const express = require('express');
const rateLimit = require('express-rate-limit');
const { body, query } = require('express-validator');
const ctrl = require('../controllers/feedController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Per-user 300/min limiter for write-heavy endpoints.
const perUserLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user && req.user.id) || req.ip,
  message: { error: 'Too many requests, slow down' },
  // Disable in test env so existing tests aren't perturbed.
  skip: () => process.env.NODE_ENV === 'test',
});

router.get(
  '/',
  requireAuth,
  [
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
    query('cursor').optional().isString(),
    query('tab').optional().isIn(['fyp', 'following']),
    validate,
  ],
  ctrl.getFeed
);

router.post(
  '/impressions',
  requireAuth,
  perUserLimiter,
  [
    body('sessionId').optional().isString().isLength({ max: 64 }),
    body('events').isArray({ min: 1, max: 200 }),
    body('events.*.idempotencyKey').isString().isLength({ min: 1, max: 128 }),
    body('events.*.trailerId').isUUID(),
    body('events.*.surface').optional().isIn(['fyp', 'profile', 'game']),
    body('events.*.watchMs').optional().isInt({ min: 0, max: 60 * 60 * 1000 }).toInt(),
    body('events.*.completed').optional().isBoolean().toBoolean(),
    body('events.*.muted').optional().isBoolean().toBoolean(),
    validate,
  ],
  ctrl.recordImpressions
);

router.post(
  '/interactions',
  requireAuth,
  perUserLimiter,
  [
    body('trailerId').isUUID().withMessage('trailerId must be a UUID'),
    body('watchTimeMs').optional().isInt({ min: 0, max: 60 * 60 * 1000 }).toInt(),
    body('durationMs').optional().isInt({ min: 0, max: 60 * 60 * 1000 }).toInt(),
    body('liked').optional().isBoolean().toBoolean(),
    body('saved').optional().isBoolean().toBoolean(),
    body('shared').optional().isBoolean().toBoolean(),
    body('skipped').optional().isBoolean().toBoolean(),
    body('idempotencyKey').optional().isString().isLength({ max: 128 }),
    validate,
  ],
  ctrl.recordInteraction
);

router.get('/saved', requireAuth, ctrl.getSaved);

module.exports = router;
