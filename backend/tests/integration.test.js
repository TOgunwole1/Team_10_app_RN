// Integration test: end-to-end "golden path" covering auth, trailers,
// feed, impressions (+idempotency), interactions, refresh token rotation
// + reuse detection, reports, and GDPR delete.
//
// Authored by qa-test-engineer. DO NOT add feature code here — if this
// file starts failing, write a tighter repro and flag the owning agent.

const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_EXPIRES_IN = '15m';
process.env.JWT_REFRESH_EXPIRES_IN = '7d';
process.env.STORAGE_DRIVER = 'local';
delete process.env.REDIS_URL;

const app = require('../server');
const {
  sequelize,
  Trailer,
  UserTrailerState,
  User,
  AuthSession,
} = require('../models');

async function waitFor(fn, { timeoutMs = 2000, intervalMs = 25 } = {}) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeoutMs) {
    last = await fn();
    if (last) return last;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error('waitFor timed out');
}

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  await sequelize.close();
});

describe('golden path integration', () => {
  // Shared state threaded through the ordered tests below.
  const creator = {
    username: 'goldcreator',
    email: 'gold-creator@example.com',
    password: 'password123',
    role: 'creator',
  };
  const viewer = {
    username: 'goldviewer',
    email: 'gold-viewer@example.com',
    password: 'password123',
  };

  let creatorAccess;
  let viewerAccess;
  let viewerRefresh;
  let viewerUserId;
  let gameId;
  let trailerId;

  test('a. register creator + viewer → access + refresh tokens', async () => {
    const c = await request(app).post('/api/auth/register').send(creator);
    expect(c.status).toBe(201);
    expect(c.body.accessToken).toBeTruthy();
    expect(c.body.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    creatorAccess = c.body.accessToken;

    const v = await request(app).post('/api/auth/register').send(viewer);
    expect(v.status).toBe(201);
    expect(v.body.accessToken).toBeTruthy();
    expect(v.body.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    viewerAccess = v.body.accessToken;
    viewerRefresh = v.body.refreshToken;
    viewerUserId = v.body.user.id;
  });

  test('b. creator creates a game', async () => {
    const res = await request(app)
      .post('/api/games')
      .set('Authorization', `Bearer ${creatorAccess}`)
      .send({
        title: 'Golden Path Game',
        description: 'integration test game',
        status: 'published',
      });
    expect(res.status).toBe(201);
    expect(res.body.game.id).toBeTruthy();
    gameId = res.body.game.id;
  });

  test('c. init trailer → complete → stub worker publishes', async () => {
    const init = await request(app)
      .post(`/api/games/${gameId}/trailers/init`)
      .set('Authorization', `Bearer ${creatorAccess}`)
      .send({ contentType: 'video/mp4', contentLength: 2048 });
    expect(init.status).toBe(201);
    expect(init.body.trailerId).toBeTruthy();
    trailerId = init.body.trailerId;

    const row = await Trailer.findByPk(trailerId);
    expect(row.status).toBe('uploading');
    // Simulate the local storage driver's multipart upload landing on disk.
    row.videoUrl = `/uploads/videos/${trailerId}.mp4`;
    await row.save();

    const complete = await request(app)
      .post(`/api/games/${gameId}/trailers/${trailerId}/complete`)
      .set('Authorization', `Bearer ${creatorAccess}`)
      .send({});
    expect(complete.status).toBe(200);
    expect(['processing', 'published']).toContain(complete.body.trailer.status);

    const published = await waitFor(async () => {
      const r = await Trailer.findByPk(trailerId);
      return r && r.status === 'published' ? r : null;
    });
    expect(published.mp4Url).toBeTruthy();
    expect(published.hlsUrl).toBeTruthy();
  });

  test('d. GET /api/feed returns the published trailer', async () => {
    const res = await request(app)
      .get('/api/feed?limit=20')
      .set('Authorization', `Bearer ${viewerAccess}`);
    expect(res.status).toBe(200);
    const items = res.body.feed || res.body.items || res.body.trailers || [];
    expect(Array.isArray(items)).toBe(true);
    const ids = items.map((t) => t.id);
    expect(ids).toContain(trailerId);
  });

  test('e. POST /api/feed/impressions with completed watch → accepted:1', async () => {
    const res = await request(app)
      .post('/api/feed/impressions')
      .set('Authorization', `Bearer ${viewerAccess}`)
      .send({
        sessionId: 'sess-gold-1',
        events: [
          {
            idempotencyKey: 'imp-gold-1',
            trailerId,
            surface: 'fyp',
            watchMs: 8000,
            completed: true,
            muted: false,
          },
        ],
      });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ accepted: 1, duplicates: 0 });
  });

  test('f. POST /api/feed/impressions with the SAME key → duplicates:1', async () => {
    const res = await request(app)
      .post('/api/feed/impressions')
      .set('Authorization', `Bearer ${viewerAccess}`)
      .send({
        sessionId: 'sess-gold-1',
        events: [
          {
            idempotencyKey: 'imp-gold-1',
            trailerId,
            surface: 'fyp',
            watchMs: 8000,
            completed: true,
          },
        ],
      });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ accepted: 0, duplicates: 1 });
  });

  test('g. POST /api/feed/interactions liked:true → user_trailer_state.liked_at set', async () => {
    const res = await request(app)
      .post('/api/feed/interactions')
      .set('Authorization', `Bearer ${viewerAccess}`)
      .send({
        trailerId,
        liked: true,
        watchTimeMs: 9000,
        durationMs: 10000,
      });
    expect(res.status).toBeLessThan(300);

    const state = await UserTrailerState.findOne({
      where: { userId: viewerUserId, trailerId },
    });
    expect(state).toBeTruthy();
    expect(state.likedAt).toBeTruthy();
  });

  test('h. refresh rotates and returns a NEW refresh token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: viewerRefresh, userId: viewerUserId });
    expect(res.status).toBe(200);
    expect(res.body.refreshToken).toMatch(/^[a-f0-9]{64}$/);
    expect(res.body.refreshToken).not.toBe(viewerRefresh);
    // Keep old for step i; store new for subsequent auth.
    // NOTE: access token may also rotate.
    // We do NOT overwrite viewerRefresh here — we want to replay it in (i).
    // But we do need a fresh access token for step (j)/(k) because logout-all
    // happens in (i) and access tokens remain valid until expiry, so we'll
    // reuse a fresh login instead of depending on a rotated access token.
  });

  test('i. replaying the OLD refresh token → 401 and all sessions revoked', async () => {
    const reuse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: viewerRefresh, userId: viewerUserId });
    expect(reuse.status).toBe(401);

    const active = await AuthSession.count({
      where: { userId: viewerUserId, revokedAt: null },
    });
    expect(active).toBe(0);
  });

  test('j. viewer re-logs in and reports the trailer → 201', async () => {
    // Fresh session after reuse detection nuked the family.
    const login = await request(app).post('/api/auth/login').send({
      email: viewer.email,
      password: viewer.password,
    });
    expect(login.status).toBe(200);
    viewerAccess = login.body.accessToken;

    const res = await request(app)
      .post('/api/reports')
      .set('Authorization', `Bearer ${viewerAccess}`)
      .send({
        targetType: 'trailer',
        targetId: trailerId,
        reason: 'spam',
        notes: 'integration test report',
      });
    expect(res.status).toBe(201);
    expect(res.body.report.status).toBe('open');
  });

  test('k. DELETE /api/auth/me → 204 and PII scrubbed', async () => {
    const del = await request(app)
      .delete('/api/auth/me')
      .set('Authorization', `Bearer ${viewerAccess}`);
    expect(del.status).toBe(204);

    const reloaded = await User.findByPk(viewerUserId);
    expect(reloaded.email).toBe(`deleted+${viewerUserId}@example.com`);
    expect(reloaded.passwordHash).toBeNull();
    expect(reloaded.deletedAt).toBeTruthy();
  });
});
