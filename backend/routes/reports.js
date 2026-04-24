const express = require('express');
const ctrl = require('../controllers/reportController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// User-facing
router.post('/reports', requireAuth, ctrl.createReport);

// Admin-only
router.get('/admin/reports', requireAuth, requireRole('admin'), ctrl.listReports);
router.post(
  '/admin/trailers/:id/moderate',
  requireAuth,
  requireRole('admin'),
  ctrl.moderateTrailer
);
router.post(
  '/admin/users/:id/ban',
  requireAuth,
  requireRole('admin'),
  ctrl.banUser
);
router.get(
  '/admin/users',
  requireAuth,
  requireRole('admin'),
  ctrl.listUsers
);

module.exports = router;
