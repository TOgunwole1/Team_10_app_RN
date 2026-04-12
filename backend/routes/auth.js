const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Per-user (and per-IP fallback) limiter on sensitive auth ops.
// 20 attempts per 15 min keyed by (email|userId|IP).
const perUserAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV !== 'production',
  keyGenerator: (req) => {
    const emailKey = req.body && req.body.email ? `e:${String(req.body.email).toLowerCase()}` : null;
    const userKey = req.body && req.body.userId ? `u:${req.body.userId}` : null;
    return emailKey || userKey || `ip:${req.ip}`;
  },
  message: { error: 'Too many authentication attempts, try again later' },
});

router.post(
  '/register',
  [
    body('username').isLength({ min: 3, max: 50 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }),
  ],
  ctrl.register
);

router.post(
  '/login',
  perUserAuthLimiter,
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  ctrl.login
);

router.post('/google', ctrl.googleSignIn);
router.post('/refresh', perUserAuthLimiter, ctrl.refresh);
router.post('/logout', requireAuth, ctrl.logout);
router.post('/logout-all', requireAuth, ctrl.logoutAll);
router.get('/sessions', requireAuth, ctrl.listSessions);
router.get('/me', requireAuth, ctrl.me);
router.patch('/me/settings', requireAuth, ctrl.updateSettings);
router.delete('/me', requireAuth, ctrl.deleteMe);

module.exports = router;
