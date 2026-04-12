const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

const app = require('../server');
const { sequelize, Game, Trailer } = require('../models');

let token;
let creatorId;
let trailerId;

beforeAll(async () => {
  await sequelize.sync({ force: true });

  const reg = await request(app).post('/api/auth/register').send({
    username: 'creator1',
    email: 'creator@example.com',
    password: 'password123',
    role: 'creator',
  });
  token = reg.body.accessToken;
  creatorId = reg.body.user.id;

  const game = await Game.create({
    creatorId,
    title: 'Test Game',
    genre: 'Action',
    status: 'published',
  });
  const trailer = await Trailer.create({
    gameId: game.id,
    title: 'Trailer 1',
    videoUrl: '/uploads/videos/test.mp4',
    durationSeconds: 30,
  });
  trailerId = trailer.id;
});

afterAll(async () => {
  await sequelize.close();
});

describe('feed', () => {
  test('GET /api/feed requires auth', async () => {
    const res = await request(app).get('/api/feed');
    expect(res.status).toBe(401);
  });

  test('GET /api/feed returns published trailers', async () => {
    const res = await request(app).get('/api/feed').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.feed)).toBe(true);
    expect(res.body.feed.length).toBeGreaterThan(0);
    expect(res.body.feed[0].id).toBe(trailerId);
  });

  test('POST /api/feed/interactions records like', async () => {
    const res = await request(app)
      .post('/api/feed/interactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ trailerId, liked: true, watchTimeMs: 25000, durationMs: 30000 });
    expect([200, 201]).toContain(res.status);
    expect(res.body.interaction.liked).toBe(true);
    expect(res.body.interaction.completed).toBe(true);
  });

  test('POST /api/feed/interactions rejects bad UUID', async () => {
    const res = await request(app)
      .post('/api/feed/interactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ trailerId: 'not-a-uuid', liked: true });
    expect(res.status).toBe(400);
  });

  test('GET /api/feed/saved returns saved interactions', async () => {
    await request(app)
      .post('/api/feed/interactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ trailerId, saved: true });

    const res = await request(app)
      .get('/api/feed/saved')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.saved.length).toBe(1);
  });
});
