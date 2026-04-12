// Transcode worker. Consumes jobs off the transcode queue and updates the
// trailer row. Today this is a STUB: it copies the raw upload URL into
// mp4_url and fakes the rest of the pipeline outputs so the end-to-end
// flow works in dev and tests without AWS MediaConvert or Mux.
//
// TODO(media): replace with MediaConvert/Mux. Real integration sketch:
//
//   const { MediaConvertClient, CreateJobCommand } = require('@aws-sdk/client-mediaconvert');
//   const mc = new MediaConvertClient({ region });
//   const job = await mc.send(new CreateJobCommand({
//     Role: process.env.MEDIACONVERT_ROLE_ARN,
//     Settings: { ... HLS ladder 240/480/720 + MP4 + poster + 6s gif ... },
//     UserMetadata: { trailerId },
//   }));
//   await trailer.update({ transcodeJobId: job.Job.Id, status: 'processing' });
//   // then an SNS -> SQS -> worker listener updates status='published'
//   // with the real hls_url/mp4_url/poster_url/preview_gif_url/duration_ms.

const { Trailer } = require('../../models');
const { getStorage } = require('../storage');
const { registerInProcessWorker, mode } = require('./queue');
const { logger } = require('../../observability/logger');

async function processTrailer({ trailerId }) {
  const trailer = await Trailer.findByPk(trailerId);
  if (!trailer) {
    logger.warn({ trailerId }, 'transcode: trailer not found');
    return;
  }

  try {
    const storage = getStorage();
    // For the stub we assume the raw upload was written to trailer.videoUrl
    // (local driver) or the storage key in transcodeJobId (s3 driver).
    const rawUrl = trailer.videoUrl || storage.getPublicUrl(trailer.transcodeJobId || '');

    // ---- STUB BEGINS ----
    await trailer.update({
      status: 'published',
      mp4Url: rawUrl,
      hlsUrl: rawUrl.replace(/\.(mp4|mov|webm)$/i, '.m3u8'),
      posterUrl: rawUrl.replace(/\.(mp4|mov|webm)$/i, '.jpg'),
      previewGifUrl: rawUrl.replace(/\.(mp4|mov|webm)$/i, '.gif'),
      durationMs: trailer.durationMs || 30000,
      width: trailer.width || 1080,
      height: trailer.height || 1920,
    });
    // ---- STUB ENDS ----

    logger.info({ trailerId }, 'transcode: trailer published (stub)');
  } catch (err) {
    logger.error({ err, trailerId }, 'transcode: failed');
    try {
      await trailer.update({ status: 'rejected' });
    } catch (_) {
      /* swallow — we already logged */
    }
  }
}

function startWorker() {
  if (mode() === 'bullmq') {
    try {
      // eslint-disable-next-line global-require, import/no-unresolved
      const { Worker } = require('bullmq');
      const url = new URL(process.env.REDIS_URL);
      const w = new Worker(
        'transcode',
        async (job) => processTrailer(job.data),
        {
          connection: {
            host: url.hostname,
            port: Number(url.port || 6379),
            password: url.password || undefined,
          },
        }
      );
      w.on('failed', (job, err) => {
        logger.error({ err, jobId: job?.id }, 'bullmq worker job failed');
      });
      logger.info('transcode worker: bullmq started');
      return w;
    } catch (err) {
      logger.warn({ err: err.message }, 'bullmq unavailable, using in-process worker');
    }
  }
  registerInProcessWorker(processTrailer);
  logger.info('transcode worker: in-process registered');
  return null;
}

// Auto-register the in-process worker at require time so the API server
// can process jobs itself in dev/test. In production set WORKER_MODE=true
// and run `node worker.js` as a separate process.
if (mode() === 'inprocess') {
  registerInProcessWorker(processTrailer);
}

module.exports = { startWorker, processTrailer };
