const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';

const bcrypt = require('bcrypt');
const app = require('../server');
const { sequelize, User, AuthSession, Profile } = require('../models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

const creds = { username: 'rotuser', email: 'rot@example.com', password: 'password123' };

describe('refresh token rotation + reuse detection', () => {
  let accessToken;
  let refreshToken;
  let userId;

  test('register returns raw refresh token + access token', async () => {
    const res = await request(app).post('/api/auth/register').send(creds);
    expect(res.status).toBe(201);
    expect(res.body.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    expect(res.body.accessToken).toBeTruthy();
    accessToken = res.body.accessToken;
    refreshToken = res.body.refreshToken;
    userId = res.body.user.id;
  });

  test('refresh rotates and returns new tokens', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken, userId });
    expect(res.status).toBe(200);
    expect(res.body.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    expect(res.body.refreshToken).not.toBe(refreshToken);
    const oldRefresh = refreshToken;
    refreshToken = res.body.refreshToken;

    // Reuse the OLD refresh token → reuse detection → 401 + all family revoked.
    const reuse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: oldRefresh, userId });
    expect(reuse.status).toBe(401);

    // All sessions for that family should now be revoked.
    const active = await AuthSession.count({
      where: { userId, revokedAt: null },
    });
    expect(active).toBe(0);
  });
});

describe('logout / logout-all', () => {
  const u = { username: 'logoutu', email: 'logout@example.com', password: 'password123' };
  let tokens;

  test('setup two sessions', async () => {
    const reg = await request(app).post('/api/auth/register').send(u);
    expect(reg.status).toBe(201);
    tokens = reg.body;
    // Second "device" session via login
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: u.email, password: u.password });
    expect(login.status).toBe(200);
    const active = await AuthSession.count({
      where: { userId: tokens.user.id, revokedAt: null },
    });
    expect(active).toBe(2);
  });

  test('logout revokes only the current session', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokens.accessToken}`)
      .send({ refreshToken: tokens.refreshToken });
    expect(res.status).toBe(200);
    const active = await AuthSession.count({
      where: { userId: tokens.user.id, revokedAt: null },
    });
    expect(active).toBe(1);
  });

  test('logout-all revokes everything', async () => {
    const res = await request(app)
      .post('/api/auth/logout-all')
      .set('Authorization', `Bearer ${tokens.accessToken}`);
    expect(res.status).toBe(200);
    const active = await AuthSession.count({
      where: { userId: tokens.user.id, revokedAt: null },
    });
    expect(active).toBe(0);
  });
});

describe('argon2 rehash of legacy bcrypt users', () => {
  const u = { username: 'legacyu', email: 'legacy@example.com', password: 'password123' };

  test('bcrypt-hashed user is rehashed to argon2 on login', async () => {
    const passwordHash = await bcrypt.hash(u.password, 10);
    expect(passwordHash.startsWith('$2')).toBe(true);
    const user = await User.create({
      username: u.username,
      email: u.email,
      passwordHash,
      role: 'user',
    });
    await Profile.create({ userId: user.id, displayName: u.username });

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: u.email, password: u.password });
    expect(login.status).toBe(200);

    const reloaded = await User.findByPk(user.id);
    expect(reloaded.passwordHash.startsWith('$argon2')).toBe(true);
  });
});

describe('reports + admin moderation', () => {
  let userToken;
  let adminToken;
  let userId;

  test('seed user + admin', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      username: 'reporter1',
      email: 'reporter@example.com',
      password: 'password123',
    });
    expect(reg.status).toBe(201);
    userToken = reg.body.accessToken;
    userId = reg.body.user.id;

    const adminHash = await User.hashPassword('password123');
    const admin = await User.create({
      username: 'adminuser',
      email: 'admin@example.com',
      passwordHash: adminHash,
      role: 'admin',
    });
    await Profile.create({ userId: admin.id, displayName: 'admin' });
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'password123' });
    expect(login.status).toBe(200);
    adminToken = login.body.accessToken;
  });

  test('user submits report', async () => {
    const res = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        targetType: 'user',
        targetId: userId,
        reason: 'spam',
        notes: 'test',
      });
    expect(res.status).toBe(201);
    expect(res.body.report.status).toBe('open');
  });

  test('non-admin cannot list reports', async () => {
    const res = await request(app)
      .get('/api/admin/reports')
      .set('Authorization', `Bearer ${userToken}`);
    expect(res.status).toBe(403);
  });

  test('admin lists reports', async () => {
    const res = await request(app)
      .get('/api/admin/reports')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.reports)).toBe(true);
    expect(res.body.reports.length).toBeGreaterThanOrEqual(1);
  });
});

describe('GDPR delete', () => {
  const u = { username: 'gdpruser', email: 'gdpr@example.com', password: 'password123' };

  test('deletes, scrubs PII, revokes sessions', async () => {
    const reg = await request(app).post('/api/auth/register').send(u);
    expect(reg.status).toBe(201);
    const { accessToken, user } = reg.body;

    const del = await request(app)
      .delete('/api/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(del.status).toBe(204);

    const reloaded = await User.findByPk(user.id);
    expect(reloaded.email).toBe(`deleted+${user.id}@example.com`);
    expect(reloaded.passwordHash).toBeNull();
    expect(reloaded.deletedAt).toBeTruthy();

    const active = await AuthSession.count({
      where: { userId: user.id, revokedAt: null },
    });
    expect(active).toBe(0);
  });
});
