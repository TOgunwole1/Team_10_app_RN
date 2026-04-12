// Separate worker entrypoint. Runs the transcode consumer outside the API
// server process. Only starts when WORKER_MODE=true so accidentally running
// this in an environment that expects the API won't silently swallow HTTP.

require('dotenv').config();
const { connectDB } = require('./config/db');
const { logger } = require('./observability/logger');
const { startWorker } = require('./services/transcode/worker');

async function main() {
  if (process.env.WORKER_MODE !== 'true') {
    logger.error('WORKER_MODE is not "true"; refusing to start worker process');
    process.exit(1);
  }
  await connectDB();
  startWorker();
  logger.info('IGM transcode worker started');
}

if (require.main === module) {
  main().catch((err) => {
    logger.error({ err }, 'worker failed to start');
    process.exit(1);
  });
}
