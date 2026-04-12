const pino = require('pino');

// Shared pino logger. Redacts common secret-bearing fields so nothing leaks
// into logs or to Sentry. Extend the paths list if new secret fields appear.
const redactPaths = [
  'req.headers.authorization',
  'req.headers.cookie',
  'headers.authorization',
  'headers.cookie',
  'password',
  'refreshToken',
  'refresh_token',
  'passwordHash',
  'password_hash',
  '*.password',
  '*.refreshToken',
  '*.passwordHash',
];

const logger = pino({
  level: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
  base: { service: 'igm-backend', env: process.env.NODE_ENV || 'development' },
  redact: { paths: redactPaths, censor: '[REDACTED]' },
  timestamp: pino.stdTimeFunctions.isoTime,
});

module.exports = { logger, redactPaths };
