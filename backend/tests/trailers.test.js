const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
// Force the local storage driver for tests — no AWS creds required.
process.env.STORAGE_DRIVER = 'local';
delete process.env.REDIS_URL;

const app = require('../server');
const { sequelize, Game, Trailer } = require('../models');

let tokenA;
let creatorA;
let gameA;

let tokenB;
let creatorB;
let gameB;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const regA = await request(app).post('/api/auth/register').send({
    username: 'creatorA',
    email: 'a@example.com',
    password: 'password123',
    role: 'creator',
  });
  tokenA = regA.body.accessToken;
  creatorA = regA.body.user.id;

  const regB = await request(app).post('/api/auth/register').send({
    username: 'creatorB',
    email: 'b@example.com',
    password: 'password123',
    role: 'creator',
  });
  tokenB = regB.body.accessToken;
  creatorB = regB.body.user.id;

  gameA = await Game.create({
    creatorId: creatorA,
    title: 'Game A',
    status: 'published',
  });
  gameB = await Game.create({
    creatorId: creatorB,
    title: 'Game B',
    status: 'published',
  });
});

afterAll(async () => {
  await sequelize.close();
});

// Small helper: wait until a condition is true (the in-process worker
// fires on setImmediate so a couple of ticks is plenty).
async function waitFor(fn, { timeoutMs = 1000, intervalMs = 20 } = {}) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error('waitFor timed out');
}

describe('trailer upload lifecycle', () => {
  test('init -> complete drives stub worker to published', async () => {
    const init = await request(app)
      .post(`/api/games/${gameA.id}/trailers/init`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ contentType: 'video/mp4', contentLength: 1024 });

    expect(init.status).toBe(201);
    expect(init.body.trailerId).toBeTruthy();
    expect(init.body.driver).toBe('local');
    expect(init.body.storageKey).toMatch(/\.mp4$/);
    // local driver returns a fallback endpoint rather than a presigned URL
    expect(init.body.localUploadUrl).toContain('/upload');

    const { trailerId } = init.body;

    // Row should exist with status='uploading'
    let row = await Trailer.findByPk(trailerId);
    expect(row.status).toBe('uploading');

    // Simulate the local multipart upload writing to disk by setting videoUrl
    row.videoUrl = `/uploads/videos/${trailerId}.mp4`;
    await row.save();

    const complete = await request(app)
      .post(`/api/games/${gameA.id}/trailers/${trailerId}/complete`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});

    expect(complete.status).toBe(200);
    expect(['processing', 'published']).toContain(complete.body.trailer.status);

    // The in-process worker stub should flip status to published shortly.
    const published = await waitFor(async () => {
      const r = await Trailer.findByPk(trailerId);
      return r.status === 'published' ? r : null;
    });
    expect(published.mp4Url).toBeTruthy();
    expect(published.hlsUrl).toBeTruthy();
    expect(published.posterUrl).toBeTruthy();
    expect(published.durationMs).toBe(30000);
    expect(published.width).toBe(1080);
    expect(published.height).toBe(1920);
  });

  test('ownership check: user B cannot init on user A game', async () => {
    const res = await request(app)
      .post(`/api/games/${gameA.id}/trailers/init`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ contentType: 'video/mp4' });
    expect(res.status).toBe(403);
  });

  test('ownership check: user B cannot complete a trailer on user A game', async () => {
    const trailer = await Trailer.create({
      gameId: gameA.id,
      title: 'tmp',
      status: 'uploading',
      videoUrl: '/uploads/videos/tmp.mp4',
    });
    const res = await request(app)
      .post(`/api/games/${gameA.id}/trailers/${trailer.id}/complete`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({});
    expect(res.status).toBe(403);
  });

  test('validation: missing contentType returns 400', async () => {
    const res = await request(app)
      .post(`/api/games/${gameA.id}/trailers/init`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({});
    expect(res.status).toBe(400);
  });

  test('GET /api/trailers/:id returns published trailer publicly', async () => {
    const trailer = await Trailer.create({
      gameId: gameA.id,
      title: 'public',
      status: 'published',
      videoUrl: '/uploads/videos/p.mp4',
      mp4Url: '/uploads/videos/p.mp4',
    });
    const res = await request(app).get(`/api/trailers/${trailer.id}`);
    expect(res.status).toBe(200);
    expect(res.body.trailer.id).toBe(trailer.id);
  });

  test('GET /api/trailers/:id hides unpublished from anonymous', async () => {
    const trailer = await Trailer.create({
      gameId: gameA.id,
      title: 'hidden',
      status: 'uploading',
    });
    const anon = await request(app).get(`/api/trailers/${trailer.id}`);
    expect(anon.status).toBe(401);

    const owner = await request(app)
      .get(`/api/trailers/${trailer.id}`)
      .set('Authorization', `Bearer ${tokenA}`);
    expect(owner.status).toBe(200);

    const other = await request(app)
      .get(`/api/trailers/${trailer.id}`)
      .set('Authorization', `Bearer ${tokenB}`);
    expect(other.status).toBe(403);
  });
});
