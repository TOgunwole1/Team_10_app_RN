const express = require('express');
const { body, param, query } = require('express-validator');
const ctrl = require('../controllers/gameController');
const trailerCtrl = require('../controllers/trailerController');
const { requireAuth, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');

const router = express.Router();

const idParam = param('id').isUUID().withMessage('Invalid id');

router.get(
  '/',
  [
    query('genre').optional().isString().trim().isLength({ max: 50 }),
    query('status').optional().isIn(['draft', 'published', 'archived']),
    query('creatorId').optional().isUUID(),
    validate,
  ],
  ctrl.listGames
);

router.get('/:id', [idParam, validate], ctrl.getGame);

router.post(
  '/',
  requireAuth,
  requireRole('creator', 'admin'),
  [
    body('title').isString().trim().isLength({ min: 1, max: 150 }),
    body('description').optional().isString().trim().isLength({ max: 5000 }),
    body('genre').optional().isString().trim().isLength({ max: 50 }),
    body('price').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['draft', 'published', 'archived']),
    validate,
  ],
  ctrl.createGame
);

router.put(
  '/:id',
  requireAuth,
  [
    idParam,
    body('title').optional().isString().trim().isLength({ min: 1, max: 150 }),
    body('description').optional().isString().trim().isLength({ max: 5000 }),
    body('genre').optional().isString().trim().isLength({ max: 50 }),
    body('price').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['draft', 'published', 'archived']),
    validate,
  ],
  ctrl.updateGame
);

router.delete('/:id', requireAuth, [idParam, validate], ctrl.deleteGame);

router.post(
  '/:id/cover',
  requireAuth,
  [idParam, validate],
  upload.single('cover'),
  ctrl.uploadCover
);

router.post(
  '/:id/trailers',
  requireAuth,
  [idParam, validate],
  upload.single('video'),
  ctrl.uploadTrailer
);

// ----- New presigned-upload lifecycle -----
router.post(
  '/:id/trailers/init',
  requireAuth,
  [
    idParam,
    body('contentType').isString().trim().isLength({ min: 1, max: 100 }),
    body('contentLength').optional().isInt({ min: 1 }),
    body('title').optional().isString().trim().isLength({ max: 150 }),
    validate,
  ],
  trailerCtrl.initTrailer
);

router.post(
  '/:id/trailers/:trailerId/complete',
  requireAuth,
  [
    idParam,
    param('trailerId').isUUID().withMessage('Invalid trailerId'),
    validate,
  ],
  trailerCtrl.completeTrailer
);

// Local-driver multipart fallback
router.post(
  '/:id/trailers/:trailerId/upload',
  requireAuth,
  [
    idParam,
    param('trailerId').isUUID().withMessage('Invalid trailerId'),
    validate,
  ],
  upload.single('video'),
  trailerCtrl.localUpload
);

module.exports = router;
