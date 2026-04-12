// Transcode queue wrapper. Uses BullMQ when REDIS_URL is set; otherwise
// falls back to an in-process async queue so dev machines without Redis
// still get an end-to-end flow (a warning is logged to make this obvious).
//
// Public API is a single `enqueueTranscode(trailerId)` plus `startWorker(fn)`
// for the worker entrypoint.

const { logger } = require('../../observability/logger');

let _queue;
let _mode;

function mode() {
  if (_mode) return _mode;
  _mode = process.env.REDIS_URL ? 'bullmq' : 'inprocess';
  return _mode;
}

function getQueue() {
  if (_queue) return _queue;

  if (mode() === 'bullmq') {
    try {
      // Lazy require so the in-process path works without bullmq installed.
      // eslint-disable-next-line global-require, import/no-unresolved
      const { Queue } = require('bullmq');
      const url = new URL(process.env.REDIS_URL);
      _queue = new Queue('transcode', {
        connection: {
          host: url.hostname,
          port: Number(url.port || 6379),
          password: url.password || undefined,
        },
      });
      logger.info('transcode queue: bullmq mode');
      return _queue;
    } catch (err) {
      logger.warn(
        { err: err.message },
        'bullmq not available — falling back to in-process transcode queue'
      );
      _mode = 'inprocess';
    }
  }

  // In-process async queue. Jobs are processed by a callback registered
  // through startWorker(). If no worker is registered yet we buffer jobs.
  const listeners = [];
  const buffer = [];
  _queue = {
    _inprocess: true,
    add: async (name, data) => {
      if (listeners.length === 0) {
        buffer.push({ name, data });
      } else {
        // Fire-and-forget; errors are caught inside the worker.
        setImmediate(() => listeners[0]({ name, data }));
      }
      return { id: `local-${Date.now()}` };
    },
    _register: (fn) => {
      listeners.push(fn);
      while (buffer.length > 0) {
        const job = buffer.shift();
        setImmediate(() => fn(job));
      }
    },
  };
  logger.warn(
    'transcode queue: REDIS_URL not set, using in-process queue (dev only)'
  );
  return _queue;
}

async function enqueueTranscode(trailerId) {
  const q = getQueue();
  const job = await q.add('transcode', { trailerId });
  return job.id;
}

// Register an in-process worker. In bullmq mode this is a no-op — the
// real worker is constructed in worker.js using bullmq's Worker class.
function registerInProcessWorker(handler) {
  const q = getQueue();
  if (q._inprocess) {
    q._register(async ({ data }) => {
      try {
        await handler(data);
      } catch (err) {
        logger.error({ err, trailerId: data.trailerId }, 'transcode worker error');
      }
    });
  }
}

function _resetForTests() {
  _queue = undefined;
  _mode = undefined;
}

module.exports = {
  enqueueTranscode,
  registerInProcessWorker,
  getQueue,
  mode,
  _resetForTests,
};
