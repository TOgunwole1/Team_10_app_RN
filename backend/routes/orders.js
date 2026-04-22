const express = require('express');
const { body, param } = require('express-validator');
const ctrl = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  requireAuth,
  [
    body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
    body('items.*.title').isString().trim().isLength({ min: 1, max: 200 }),
    body('items.*.unitPrice').isFloat({ min: 0 }),
    body('items.*.quantity').isInt({ min: 1 }),
    body('items.*.gameId').optional({ nullable: true }).isUUID(),
    validate,
  ],
  ctrl.createOrder,
);

router.get('/', requireAuth, ctrl.getOrders);

router.get(
  '/:id',
  requireAuth,
  [param('id').isUUID().withMessage('Invalid order id'), validate],
  ctrl.getOrder,
);

router.post(
  '/:id/retry-email',
  requireAuth,
  [param('id').isUUID().withMessage('Invalid order id'), validate],
  ctrl.retryEmail,
);

module.exports = router;
