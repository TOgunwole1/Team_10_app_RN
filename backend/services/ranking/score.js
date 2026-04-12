// Two-stage ranking: feature extraction + weighted linear scoring.
//
// All inputs to scoreTrailers come from pre-fetched state so this function is
// pure and trivially testable.

const WEIGHTS = {
  completion_rate: 1.2,
  like_rate: 1.0,
  save_rate: 1.4,
  freshness: 0.8,
  tag_affinity: 1.5,
  creator_affinity: 1.0,
  skip_penalty: -1.5,
  creator_saturation: -0.6,
  cold_start_boost: 0.5,
};

const FRESHNESS_HALF_LIFE_MS = 3 * 24 * 60 * 60 * 1000;

function freshnessDecay(createdAt) {
  if (!createdAt) return 0;
  const age = Date.now() - new Date(createdAt).getTime();
  if (age <= 0) return 1;
  return Math.pow(0.5, age / FRESHNESS_HALF_LIFE_MS);
}

function stableHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return (h & 0x7fffffff) / 0x7fffffff; // 0..1
}

/**
 * @param {Array} trailers raw trailer models (w/ game.creator)
 * @param {Object} ctx
 * @param {Map<string, Object>} ctx.viewerStates user_trailer_state by trailerId
 * @param {Map<string, number>} ctx.genreAffinity genre -> weight
 * @param {Map<string, number>} ctx.creatorAffinity creatorId -> weight
 * @param {Map<string, {views:number, likes:number, saves:number, completions:number, totalWatch:number}>} ctx.trailerAgg
 * @param {number} ctx.seed deterministic seed for jitter
 * @param {boolean} ctx.coldStart
 */
function scoreTrailers(trailers, ctx) {
  const {
    viewerStates,
    genreAffinity,
    creatorAffinity,
    trailerAgg,
    seed = 0,
    coldStart = false,
  } = ctx;

  // Creator saturation count within this candidate batch.
  const creatorCount = new Map();
  for (const t of trailers) {
    const cid = t.game?.creatorId || t.game?.creator?.id;
    if (cid) creatorCount.set(cid, (creatorCount.get(cid) || 0) + 1);
  }

  return trailers.map((t) => {
    const viewer = viewerStates.get(t.id);
    const agg = trailerAgg.get(t.id) || {};
    const genre = t.game?.genre;
    const cid = t.game?.creatorId || t.game?.creator?.id;

    const views = Number(agg.views || 0);
    const likes = Number(agg.likes || 0);
    const saves = Number(agg.saves || 0);
    const completions = Number(agg.completions || 0);

    const completionRate = views > 0 ? completions / views : 0;
    const likeRate = views > 0 ? likes / views : 0;
    const saveRate = views > 0 ? saves / views : 0;

    const fresh = freshnessDecay(t.createdAt || t.created_at);
    const tagAff = genre ? (genreAffinity.get(genre) || 0) : 0;
    const creatorAff = cid ? (creatorAffinity.get(cid) || 0) : 0;
    const sat = cid ? Math.max(0, (creatorCount.get(cid) || 1) - 1) : 0;
    const skipPenalty = viewer?.skipCount ? Math.min(viewer.skipCount, 3) : 0;

    let score = 0;
    score += WEIGHTS.completion_rate * completionRate;
    score += WEIGHTS.like_rate * likeRate;
    score += WEIGHTS.save_rate * saveRate;
    score += WEIGHTS.freshness * fresh;
    score += WEIGHTS.tag_affinity * Math.tanh(tagAff / 3);
    score += WEIGHTS.creator_affinity * Math.tanh(creatorAff / 3);
    score += WEIGHTS.skip_penalty * skipPenalty;
    score += WEIGHTS.creator_saturation * sat;
    if (coldStart) score += WEIGHTS.cold_start_boost * fresh;

    // Hard demote for already liked/completed (less aggressive).
    if (viewer?.likedAt) score -= 1.0;
    if (viewer?.completed) score -= 0.4;

    // Deterministic jitter from (seed, trailerId) so paging is stable.
    const jitter = (stableHash(`${seed}:${t.id}`) - 0.5) * 0.2;
    score += jitter;

    return { trailer: t, score, features: { completionRate, likeRate, saveRate, fresh, tagAff, creatorAff, skipPenalty, sat } };
  }).sort((a, b) => b.score - a.score);
}

module.exports = { scoreTrailers, WEIGHTS, freshnessDecay };
