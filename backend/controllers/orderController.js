const { sequelize, Order, OrderItem, User } = require('../models');
const { sendOrderConfirmation } = require('../services/email');
const { logger } = require('../observability/logger');

const TAX_RATE = 0.10;
const MAX_RETRIES = 2;

async function createOrder(req, res, next) {
  const { items } = req.body;
  const userId = req.user.id;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items array is required and must not be empty' });
  }

  const t = await sequelize.transaction();

  try {
    // Calculate totals server-side to prevent client manipulation
    let subtotal = 0;
    const orderItems = items.map((item) => {
      const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
      const quantity = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const lineTotal = +(unitPrice * quantity).toFixed(2);
      subtotal += lineTotal;

      return {
        gameId: item.gameId || null,
        title: String(item.title || '').slice(0, 200),
        unitPrice,
        quantity,
        lineTotal,
      };
    });

    subtotal = +subtotal.toFixed(2);
    const tax = +(subtotal * TAX_RATE).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    const order = await Order.create(
      { userId, subtotal, tax, total, status: 'paid' },
      { transaction: t },
    );

    const itemsWithOrderId = orderItems.map((item) => ({
      ...item,
      orderId: order.id,
    }));

    await OrderItem.bulkCreate(itemsWithOrderId, { transaction: t });

    await t.commit();

    // Send confirmation email asynchronously (don't block response)
    sendConfirmationEmail(order, orderItems, userId).catch((err) => {
      logger.error({ err, orderId: order.id }, 'Background email send failed');
    });

    return res.status(201).json({
      order: {
        id: order.id,
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        status: order.status,
        createdAt: order.createdAt,
      },
      items: orderItems,
      emailQueued: true,
    });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function sendConfirmationEmail(order, items, userId) {
  let lastError = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const user = await User.findByPk(userId);
      if (!user?.email) {
        await Order.update({ emailError: 'No email on file' }, { where: { id: order.id } });
        return;
      }

      await sendOrderConfirmation({
        to: user.email,
        order: { ...order.get(), createdAt: order.createdAt },
        items,
      });

      await Order.update({ emailSent: true, emailError: null }, { where: { id: order.id } });
      logger.info({ orderId: order.id, attempt }, 'Order confirmation email sent');
      return;
    } catch (err) {
      lastError = err;
      logger.warn({ err, orderId: order.id, attempt }, 'Email send attempt failed');
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 1000 * attempt));
      }
    }
  }

  await Order.update(
    { emailError: lastError?.message || 'Send failed after retries' },
    { where: { id: order.id } },
  );
}

async function getOrders(req, res, next) {
  try {
    const orders = await Order.findAll({
      where: { userId: req.user.id },
      include: [{ model: OrderItem, as: 'items' }],
      order: [['createdAt', 'DESC']],
      limit: 50,
    });

    return res.json({ orders });
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: OrderItem, as: 'items' }],
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    return res.json({ order });
  } catch (err) {
    next(err);
  }
}

async function retryEmail(req, res, next) {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.emailSent) {
      return res.json({ message: 'Email was already sent', emailSent: true });
    }

    const items = await OrderItem.findAll({ where: { orderId: order.id } });

    // Fire-and-forget retry
    sendConfirmationEmail(order, items.map((i) => i.get()), req.user.id).catch((err) => {
      logger.error({ err, orderId: order.id }, 'Email retry failed');
    });

    return res.json({ message: 'Email retry queued', emailQueued: true });
  } catch (err) {
    next(err);
  }
}

module.exports = { createOrder, getOrders, getOrder, retryEmail };
