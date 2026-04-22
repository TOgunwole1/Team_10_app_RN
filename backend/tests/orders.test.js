const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';

const app = require('../server');
const { sequelize } = require('../models');

let accessToken;
let userId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  // Register a test user
  const res = await request(app).post('/api/auth/register').send({
    username: 'ordertester',
    email: 'order@example.com',
    password: 'password123',
  });
  accessToken = res.body.accessToken;
  userId = res.body.userId;
}, 15000);

afterAll(async () => {
  await sequelize.close();
});

describe('POST /api/orders', () => {
  test('rejects unauthenticated request', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ items: [{ title: 'Game', unitPrice: 9.99, quantity: 1 }] });
    expect(res.status).toBe(401);
  });

  test('rejects empty items array', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ items: [] });
    expect(res.status).toBe(400);
  });

  test('rejects missing items field', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({});
    expect(res.status).toBe(400);
  });

  test('creates order with correct totals', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        items: [
          { title: 'Pixel Quest', unitPrice: 19.99, quantity: 2 },
          { title: 'Neon Rush', unitPrice: 9.99, quantity: 1 },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body.order).toBeDefined();
    expect(res.body.items).toHaveLength(2);
    expect(res.body.emailQueued).toBe(true);

    const subtotal = 19.99 * 2 + 9.99;
    const tax = +(subtotal * 0.10).toFixed(2);
    const total = +(subtotal + tax).toFixed(2);

    expect(Number(res.body.order.subtotal)).toBeCloseTo(subtotal, 2);
    expect(Number(res.body.order.tax)).toBeCloseTo(tax, 2);
    expect(Number(res.body.order.total)).toBeCloseTo(total, 2);
    expect(res.body.order.status).toBe('paid');
  });

  test('creates order with zero-price item (demo)', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        items: [{ title: 'Free Demo', unitPrice: 0, quantity: 1 }],
      });

    expect(res.status).toBe(201);
    expect(Number(res.body.order.subtotal)).toBe(0);
    expect(Number(res.body.order.total)).toBe(0);
  });
});

describe('GET /api/orders', () => {
  test('returns user orders', async () => {
    const res = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.orders)).toBe(true);
    expect(res.body.orders.length).toBeGreaterThanOrEqual(2);
    // Most recent first
    const dates = res.body.orders.map((o) => new Date(o.createdAt).getTime());
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
    }
  });

  test('returns order with items by id', async () => {
    const listRes = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`);
    const orderId = listRes.body.orders[0].id;

    const res = await request(app)
      .get(`/api/orders/${orderId}`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.order.id).toBe(orderId);
    expect(Array.isArray(res.body.order.items)).toBe(true);
  });

  test('returns 404 for non-existent order', async () => {
    const res = await request(app)
      .get('/api/orders/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/orders/:id/retry-email', () => {
  test('queues email retry for existing order', async () => {
    const listRes = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${accessToken}`);
    const orderId = listRes.body.orders[0].id;

    const res = await request(app)
      .post(`/api/orders/${orderId}/retry-email`)
      .set('Authorization', `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.emailQueued || res.body.emailSent).toBeTruthy();
  });
});
