const { Op, fn, col } = require('sequelize');
const {
  UserTrailerState,
  TrailerImpression,
  Trailer,
  Game,
} = require('../../models');
const { getCandidates } = require('./candidates');
const { scoreTrailers } = require('./score');
const { diversify } = require('./diversify');

async function loadViewerContext(userId) {
  const states = await UserTrailerState.findAll({ where: { userId }, raw: true });
  const viewerStates = new Map();
  const creatorAffinity = new Map();
  let totalEngagement = 0;
  for (const s of states) {
    viewerStates.set(s.trailerId, {
      likedAt: s.liked_at || s.likedAt,
      savedAt: s.saved_at || s.savedAt,
      completed: s.completed,
      skipCount: s.skip_count || s.skipCount || 0,
      totalWatchMs: s.total_watch_ms || s.totalWatchMs || 0,
      viewCount: s.view_count || s.viewCount || 0,
    });
    if (s.liked_at || s.likedAt || s.saved_at || s.savedAt) totalEngagement += 1;
  }

  // Genre affinity via joined query.
  const likedRows = await UserTrailerState.findAll({
    where: { userId, likedAt: { [Op.ne]: null } },
    include: [{
      model: Trailer,
      as: 'trailer',
      attributes: ['id', 'gameId'],
      include: [{ model: Game, as: 'game', attributes: ['id', 'genre', 'creatorId'] }],
    }],
  });
  const genreAffinity = new Map();
  for (const row of likedRows) {
    const g = row.trailer?.game?.genre;
    const c = row.trailer?.game?.creatorId;
    if (g) genreAffinity.set(g, (genreAffinity.get(g) || 0) + 1);
    if (c) creatorAffinity.set(c, (creatorAffinity.get(c) || 0) + 1);
  }

  return { viewerStates, genreAffinity, creatorAffinity, totalEngagement };
}

async function loadTrailerAggregates(trailerIds) {
  if (trailerIds.length === 0) return new Map();
  const rows = await UserTrailerState.findAll({
    where: { trailerId: { [Op.in]: trailerIds } },
    attributes: [
      'trailerId',
      [fn('SUM', col('view_count')), 'views'],
      [fn('SUM', col('total_watch_ms')), 'totalWatch'],
      [fn('COUNT', col('liked_at')), 'likes'],
      [fn('COUNT', col('saved_at')), 'saves'],
    ],
    group: ['trailer_id'],
    raw: true,
  });
  const map = new Map();
  for (const r of rows) {
    map.set(r.trailerId, {
      views: Number(r.views || 0),
      totalWatch: Number(r.totalWatch || 0),
      likes: Number(r.likes || 0),
      saves: Number(r.saves || 0),
      completions: 0,
    });
  }
  // Completions from impressions.
  const compRows = await TrailerImpression.findAll({
    where: { trailerId: { [Op.in]: trailerIds }, completed: true },
    attributes: ['trailerId', [fn('COUNT', col('id')), 'completions']],
    group: ['trailer_id'],
    raw: true,
  });
  for (const r of compRows) {
    const existing = map.get(r.trailerId) || { views: 0, totalWatch: 0, likes: 0, saves: 0, completions: 0 };
    existing.completions = Number(r.completions || 0);
    map.set(r.trailerId, existing);
  }
  return map;
}

/**
 * Build a ranked feed page.
 * @returns {Promise<Array>} array of { trailer, score }
 */
async function buildFeed({ userId, seed, limit, excludeIds, tab }) {
  const { viewerStates, genreAffinity, creatorAffinity, totalEngagement } =
    await loadViewerContext(userId);
  const coldStart = totalEngagement < 5;

  const { trailers } = await getCandidates({ userId, limit, excludeIds, tab });
  if (trailers.length === 0) return [];

  const trailerAgg = await loadTrailerAggregates(trailers.map((t) => t.id));

  const scored = scoreTrailers(trailers, {
    viewerStates,
    genreAffinity,
    creatorAffinity,
    trailerAgg,
    seed,
    coldStart,
  });

  return diversify(scored, limit);
}

module.exports = { buildFeed, loadViewerContext, loadTrailerAggregates };
