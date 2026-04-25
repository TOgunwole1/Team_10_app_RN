// Sentry must be initialised before any other imports for its async hooks
// to capture downstream work. Behind SENTRY_DSN so it's a no-op when unset.
//server 
const Sentry = require('@sentry/node');
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE || 0.1),
  });
}

const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const rateLimit = require('express-rate-limit');
const pinoHttp = require('pino-http');
require('dotenv').config();

const { connectDB } = require('./config/db');
const { sequelize } = require('./models');
const { logger, redactPaths } = require('./observability/logger');
const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profiles');
const gameRoutes = require('./routes/games');
const trailerRoutes = require('./routes/trailers');
const feedRoutes = require('./routes/feed');
const reportRoutes = require('./routes/reports');
const orderRoutes = require('./routes/orders');

const app = express();
const PORT = process.env.PORT || 5001;
const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

app.disable('x-powered-by');
app.set('trust proxy', 1);

// ---- Request ID + structured logging ----
app.use((req, res, next) => {
  const incoming = req.headers['x-request-id'];
  req.id = typeof incoming === 'string' && incoming.length > 0 ? incoming : crypto.randomUUID();
  res.setHeader('x-request-id', req.id);
  next();
});

app.use(
  pinoHttp({
    logger,
    genReqId: (req) => req.id,
    redact: { paths: redactPaths, censor: '[REDACTED]' },
    autoLogging: { ignore: (req) => req.url === '/health' },
    customLogLevel: (req, res, err) => {
      if (err || res.statusCode >= 500) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
  })
);

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = (process.env.CORS_ORIGIN || '*')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== 'production',
  message: { error: 'Too many authentication attempts, try again later' },
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/games', gameRoutes);
app.use('/api/trailers', trailerRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api', reportRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500) {
    (req.log || logger).error({ err }, 'unhandled error');
    if (process.env.SENTRY_DSN) Sentry.captureException(err);
  }
  const body = { error: err.expose || status < 500 ? err.message : 'Internal server error' };
  if (!isProd && status >= 500) body.stack = err.stack;
  res.status(status).json(body);
});

const start = async () => {
  await connectDB();
  // Only sync models when running tests. In every other env the schema is
  // expected to come from `npm run migrate`.
  if (isTest) {
    await sequelize.sync();
    logger.info('Models synced (test env)');
  }
  app.listen(PORT, () => {
    logger.info(
      { port: PORT, env: process.env.NODE_ENV || 'development' },
      'IGM API listening'
    );
  });
};

if (require.main === module) {
  start();
}

module.exports = app;
