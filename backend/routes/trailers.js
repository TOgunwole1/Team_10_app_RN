const express = require('express');
const { param } = require('express-validator');
const trailerCtrl = require('../controllers/trailerController');
const validate = require('../middleware/validate');
const { verifyAccessToken } = require('../middleware/auth');

const router = express.Router();

// Optional-auth middleware: attaches req.user when a valid token is
// provided but does NOT reject the request when it's missing. The
// controller decides whether auth is required based on trailer.status.
const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    req.user = verifyAccessToken(token);
  } catch (_) {
    /* invalid token -> treat as anonymous */
  }
  next();
};

router.get(
  '/:id',
  optionalAuth,
  [param('id').isUUID().withMessage('Invalid id'), validate],
  trailerCtrl.getTrailer
);

module.exports = router;
