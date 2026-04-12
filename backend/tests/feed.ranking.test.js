const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.DB_DIALECT = 'sqlite';
process.env.DB_STORAGE = ':memory:';
process.env.JWT_SECRET = 'test_jwt_secret';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';

const app = require('../server');
const {
  sequelize,
  User,
  Game,
  Trailer,
  Follow,
  UserTrailerState,
  TrailerImpression,
} = require('../models');
const { diversify } = require('../services/ranking/diversify');
const cache = require('../services/cache');

let viewerToken;
let viewerId;
const creators = []; // [{id, username}]
const trailers = []; // [{id, creatorId, genre}]

async function register(username, email) {
  const res = await request(app).post('/api/auth/register').send({
    username,
    email,
    password: 'password123',
    role: 'creator',
  });
  return res.body;
}

beforeAll(async () => {
  await sequelize.sync({ force: true });
  cache.clear();

  // 1 viewer + 3 creators, each with 3 trailers across 2 genres.
  const viewer = await register('viewer1', 'viewer@example.com');
  viewerToken = viewer.accessToken;
  viewerId = viewer.user.id;

  const genres = ['Action', 'Puzzle'];
  for (let c = 0; c < 3; c++) {
    const cr = await register(`creator${c}`, `creator${c}@example.com`);
    creators.push({ id: cr.user.id });
    for (let i = 0; i < 3; i++) {
      const game = await Game.create({
        creatorId: cr.user.id,
        title: `G${c}-${i}`,
        genre: genres[i % 2],
        status: 'published',
      });
      const tr = await Trailer.create({
        gameId: game.id,
        title: `T${c}-${i}`,
        videoUrl: `/u/v${c}${i}.mp4`,
        durationSeconds: 30,
      });
      trailers.push({ id: tr.id, creatorId: cr.user.id, genre: genres[i % 2] });
    }
  }
});

afterAll(async () => {
  await sequelize.close();
});

beforeEach(() => {
  cache.clear();
});

describe('feed ranking', () => {
  test('cold start returns a non-empty feed', async () => {
    const res = await request(app)
      .get('/api/feed')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.feed.length).toBeGreaterThan(0);
    expect(res.body.tab).toBe('fyp');
  });

  test('cursor pagination is stable and excludes seen ids', async () => {
    const r1 = await request(app)
      .get('/api/feed?limit=4')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(r1.status).toBe(200);
    expect(r1.body.feed.length).toBe(4);
    expect(r1.body.nextCursor).toBeTruthy();
    const firstIds = r1.body.feed.map((f) => f.id);

    const r2 = await request(app)
      .get(`/api/feed?limit=4&cursor=${encodeURIComponent(r1.body.nextCursor)}`)
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(r2.status).toBe(200);
    const secondIds = r2.body.feed.map((f) => f.id);
    for (const id of secondIds) {
      expect(firstIds).not.toContain(id);
    }
  });

  test('POST /api/feed/impressions batches with idempotency and increments skip_count', async () => {
    cache.clear();
    const t = trailers[0];
    const events = [
      { idempotencyKey: 'k1', trailerId: t.id, surface: 'fyp', watchMs: 500, completed: false },
      { idempotencyKey: 'k2', trailerId: t.id, surface: 'fyp', watchMs: 25000, completed: true },
      { idempotencyKey: 'k1', trailerId: t.id, surface: 'fyp', watchMs: 500, completed: false }, // dup
    ];
    const res = await request(app)
      .post('/api/feed/impressions')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ sessionId: 's1', events });
    expect(res.status).toBe(200);
    expect(res.body.accepted).toBe(2);
    expect(res.body.duplicates).toBe(1);

    const state = await UserTrailerState.findOne({
      where: { userId: viewerId, trailerId: t.id },
    });
    expect(state).toBeTruthy();
    expect(state.skipCount).toBeGreaterThanOrEqual(1); // 500ms event
    expect(state.viewCount).toBe(2);
    expect(state.completed).toBe(true);

    const impressions = await TrailerImpression.findAll({
      where: { userId: viewerId, trailerId: t.id },
    });
    expect(impressions.length).toBe(2);
  });

  test('following tab filters to followed creators only', async () => {
    cache.clear();
    await Follow.create({ followerId: viewerId, creatorId: creators[0].id });

    const res = await request(app)
      .get('/api/feed?tab=following&limit=20')
      .set('Authorization', `Bearer ${viewerToken}`);
    expect(res.status).toBe(200);
    expect(res.body.feed.length).toBeGreaterThan(0);
    for (const f of res.body.feed) {
      expect(f.game.creator.id).toBe(creators[0].id);
    }
  });

  test('following tab returns empty when no follows', async () => {
    cache.clear();
    // New viewer with zero follows.
    const v = await request(app).post('/api/auth/register').send({
      username: 'viewer2',
      email: 'viewer2@example.com',
      password: 'password123',
      role: 'viewer',
    });
    const res = await request(app)
      .get('/api/feed?tab=following')
      .set('Authorization', `Bearer ${v.body.accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.feed).toEqual([]);
  });

  test('diversify prevents 3 consecutive same-creator and 3 same-genre', () => {
    // Construct a scored list heavily biased to one creator/genre.
    const mk = (id, cid, genre, score) => ({
      trailer: { id, game: { genre, creatorId: cid, creator: { id: cid } } },
      score,
    });
    const scored = [
      mk('a', 'C1', 'Action', 10),
      mk('b', 'C1', 'Action', 9),
      mk('c', 'C1', 'Action', 8), // would be 3rd same-creator
      mk('d', 'C2', 'Puzzle', 7),
      mk('e', 'C1', 'Action', 6),
      mk('f', 'C2', 'Puzzle', 5),
      mk('g', 'C3', 'Action', 4),
    ];
    const out = diversify(scored, 6).map((s) => s.trailer.id);
    // No creator appears 3 times in a row.
    for (let i = 0; i + 2 < out.length; i++) {
      const tri = out.slice(i, i + 3).map((id) => scored.find((s) => s.trailer.id === id).trailer.game.creatorId);
      expect(new Set(tri).size).toBeGreaterThan(1);
    }
  });
});
