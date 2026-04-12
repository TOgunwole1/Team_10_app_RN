const { Op, fn, col } = require('sequelize');
const {
  Trailer,
  Game,
  User,
  UserTrailerState,
  TrailerImpression,
  Follow,
} = require('../../models');

const FRESH_WINDOW_DAYS = 14;
const POPULAR_WINDOW_DAYS = 7;

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

const BASE_INCLUDE = [{
  model: Game,
  as: 'game',
  required: true,
  where: { status: 'published' },
  include: [{ model: User, as: 'creator', attributes: ['id', 'username', 'avatarUrl'] }],
}];

function dedupe(list) {
  const seen = new Set();
  const out = [];
  for (const t of list) {
    if (seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out;
}

async function fetchFresh(limit, excludeIds) {
  const where = { createdAt: { [Op.gte]: daysAgo(FRESH_WINDOW_DAYS) } };
  if (excludeIds.length) where.id = { [Op.notIn]: excludeIds };
  return Trailer.findAll({
    where,
    include: BASE_INCLUDE,
    order: [['created_at', 'DESC']],
    limit,
  });
}

async function fetchPopular(limit, excludeIds) {
  // Pull the hottest trailers by view_count within the window.
  const since = daysAgo(POPULAR_WINDOW_DAYS);
  const stateRows = await UserTrailerState.findAll({
    attributes: [
      'trailerId',
      [fn('SUM', col('view_count')), 'views'],
      [fn('SUM', col('total_watch_ms')), 'watch'],
    ],
    where: { updatedAt: { [Op.gte]: since } },
    group: ['trailer_id'],
    raw: true,
    limit: limit * 3,
  });
  let hotIds = stateRows
    .sort((a, b) => Number(b.views || 0) - Number(a.views || 0))
    .map((r) => r.trailerId);
  if (excludeIds.length) hotIds = hotIds.filter((id) => !excludeIds.includes(id));
  if (hotIds.length === 0) {
    // Cold-start fallback: newest published.
    const where = excludeIds.length ? { id: { [Op.notIn]: excludeIds } } : {};
    return Trailer.findAll({
      where,
      include: BASE_INCLUDE,
      order: [['created_at', 'DESC']],
      limit,
    });
  }
  const trailers = await Trailer.findAll({
    where: { id: { [Op.in]: hotIds.slice(0, limit) } },
    include: BASE_INCLUDE,
  });
  // Preserve hot order.
  const map = new Map(trailers.map((t) => [t.id, t]));
  return hotIds.map((id) => map.get(id)).filter(Boolean);
}

async function fetchPersonalized(userId, limit, excludeIds) {
  // Top genres the user has liked.
  const liked = await UserTrailerState.findAll({
    where: { userId, likedAt: { [Op.ne]: null } },
    include: [{
      model: Trailer,
      as: 'trailer',
      attributes: ['id'],
      include: [{ model: Game, as: 'game', attributes: ['genre'] }],
    }],
    limit: 100,
  });
  const genreCounts = new Map();
  for (const row of liked) {
    const g = row.trailer?.game?.genre;
    if (!g) continue;
    genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
  }
  if (genreCounts.size === 0) return [];
  const topGenres = Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([g]) => g);
  const where = {};
  if (excludeIds.length) where.id = { [Op.notIn]: excludeIds };
  return Trailer.findAll({
    where,
    include: [{
      model: Game,
      as: 'game',
      required: true,
      where: { status: 'published', genre: { [Op.in]: topGenres } },
      include: [{ model: User, as: 'creator', attributes: ['id', 'username', 'avatarUrl'] }],
    }],
    order: [['created_at', 'DESC']],
    limit,
  });
}

async function fetchFollowing(userId, limit, excludeIds) {
  const follows = await Follow.findAll({ where: { followerId: userId }, raw: true });
  const creatorIds = follows.map((f) => f.creatorId);
  if (creatorIds.length === 0) return [];
  const where = {};
  if (excludeIds.length) where.id = { [Op.notIn]: excludeIds };
  return Trailer.findAll({
    where,
    include: [{
      model: Game,
      as: 'game',
      required: true,
      where: { status: 'published', creatorId: { [Op.in]: creatorIds } },
      include: [{ model: User, as: 'creator', attributes: ['id', 'username', 'avatarUrl'] }],
    }],
    order: [['created_at', 'DESC']],
    limit,
  });
}

/**
 * Collect candidates from multiple pools.
 * @param {Object} opts
 * @param {string} opts.userId
 * @param {number} opts.limit target final count; we over-fetch.
 * @param {string[]} opts.excludeIds already-seen ids to skip.
 * @param {'fyp'|'following'} [opts.tab]
 */
async function getCandidates({ userId, limit, excludeIds, tab }) {
  const over = limit * 5;
  if (tab === 'following') {
    const list = await fetchFollowing(userId, over, excludeIds);
    return { pool: 'following', trailers: dedupe(list) };
  }

  const [fresh, popular, personalized, following] = await Promise.all([
    fetchFresh(Math.ceil(over * 0.35), excludeIds),
    fetchPopular(Math.ceil(over * 0.35), excludeIds),
    fetchPersonalized(userId, Math.ceil(over * 0.2), excludeIds),
    fetchFollowing(userId, Math.ceil(over * 0.1), excludeIds),
  ]);

  const merged = dedupe([...personalized, ...following, ...fresh, ...popular]);
  // Cold-start: if merged empty (tiny DBs), fall back to any published trailer.
  if (merged.length === 0) {
    const where = excludeIds.length ? { id: { [Op.notIn]: excludeIds } } : {};
    const fallback = await Trailer.findAll({
      where,
      include: BASE_INCLUDE,
      order: [['created_at', 'DESC']],
      limit: over,
    });
    return { pool: 'cold-start', trailers: fallback };
  }
  return { pool: 'mixed', trailers: merged };
}

module.exports = { getCandidates };
