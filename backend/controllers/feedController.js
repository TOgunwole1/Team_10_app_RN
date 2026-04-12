const crypto = require('crypto');
const { Op } = require('sequelize');
const {
  Trailer,
  Game,
  User,
  Interaction,
  UserTrailerState,
  TrailerImpression,
  sequelize,
} = require('../models');
const cache = require('../services/cache');
const { buildFeed } = require('../services/ranking');

const COMPLETION_THRESHOLD = 0.8;
const SKIP_THRESHOLD_MS = 3000;

// ---------- cursor helpers ----------
function hmac(str) {
  return crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'dev_secret')
    .update(str)
    .digest('base64url');
}

function encodeCursor(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = hmac(body);
  return `${body}.${sig}`;
}

function decodeCursor(cursor) {
  if (!cursor || typeof cursor !== 'string') return null;
  const [body, sig] = cursor.split('.');
  if (!body || !sig) return null;
  if (hmac(body) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

function serializeTrailer(t, extra = {}) {
  return {
    id: t.id,
    title: t.title,
    videoUrl: t.videoUrl,
    thumbnailUrl: t.thumbnailUrl,
    durationSeconds: t.durationSeconds,
    createdAt: t.createdAt,
    game: t.game && {
      id: t.game.id,
      title: t.game.title,
      genre: t.game.genre,
      coverImageUrl: t.game.coverImageUrl,
      creator: t.game.creator,
    },
    ...extra,
  };
}

// ---------- GET /api/feed ----------
exports.getFeed = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const tab = req.query.tab === 'following' ? 'following' : 'fyp';

    const cursor = decodeCursor(req.query.cursor);
    const seed = cursor?.seed || Math.floor(Math.random() * 1e9);
    // excludeIds: merge cursor excludes with in-memory seen cache.
    const cursorExcludes = Array.isArray(cursor?.excludeIds) ? cursor.excludeIds : [];
    const seenFromCache = Array.from(cache.getSeen(userId));
    const excludeIds = Array.from(new Set([...cursorExcludes, ...seenFromCache]));

    const ranked = await buildFeed({ userId, seed, limit, excludeIds, tab });

    const feed = ranked.map(({ trailer, score }) =>
      serializeTrailer(trailer, { score, viewerState: null })
    );

    // Track seen for 24h so subsequent requests don't repeat.
    cache.addSeen(userId, feed.map((f) => f.id));

    const nextCursor = feed.length === limit
      ? encodeCursor({
          seed,
          offset: (cursor?.offset || 0) + feed.length,
          // Cap excludeIds length to avoid unbounded cursor growth.
          excludeIds: [...excludeIds, ...feed.map((f) => f.id)].slice(-500),
        })
      : null;

    res.json({ feed, nextCursor, tab });
  } catch (err) {
    next(err);
  }
};

// ---------- POST /api/feed/impressions ----------
exports.recordImpressions = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { sessionId, events } = req.body;
    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'events must be a non-empty array' });
    }
    if (events.length > 200) {
      return res.status(400).json({ error: 'max 200 events per batch' });
    }

    let accepted = 0;
    let duplicates = 0;
    const aggregate = new Map(); // trailerId -> running totals

    for (const ev of events) {
      if (!ev || !ev.trailerId || !ev.idempotencyKey) {
        continue;
      }
      const watchMs = Math.max(0, Number(ev.watchMs || 0));
      const completed = !!ev.completed;
      const surface = ['fyp', 'profile', 'game'].includes(ev.surface) ? ev.surface : 'fyp';

      try {
        await TrailerImpression.create({
          userId,
          trailerId: ev.trailerId,
          sessionId: sessionId || null,
          surface,
          shownAt: ev.shownAt ? new Date(ev.shownAt) : null,
          exitedAt: ev.exitedAt ? new Date(ev.exitedAt) : null,
          watchMs,
          completed,
          muted: !!ev.muted,
          appVersion: ev.appVersion || null,
          device: ev.device || null,
          idempotencyKey: ev.idempotencyKey,
        });
        accepted += 1;
      } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
          duplicates += 1;
          continue;
        }
        throw err;
      }

      const agg = aggregate.get(ev.trailerId) || {
        lastWatchMs: 0,
        totalWatchMs: 0,
        viewCount: 0,
        skipCount: 0,
        completed: false,
      };
      agg.lastWatchMs = watchMs;
      agg.totalWatchMs += watchMs;
      agg.viewCount += 1;
      if (watchMs < SKIP_THRESHOLD_MS) agg.skipCount += 1;
      if (completed) agg.completed = true;
      aggregate.set(ev.trailerId, agg);
    }

    // Upsert aggregates.
    for (const [trailerId, agg] of aggregate.entries()) {
      const [row, created] = await UserTrailerState.findOrCreate({
        where: { userId, trailerId },
        defaults: {
          userId,
          trailerId,
          lastWatchMs: agg.lastWatchMs,
          totalWatchMs: agg.totalWatchMs,
          viewCount: agg.viewCount,
          skipCount: agg.skipCount,
          completed: agg.completed,
        },
      });
      if (!created) {
        row.lastWatchMs = agg.lastWatchMs;
        row.totalWatchMs = (row.totalWatchMs || 0) + agg.totalWatchMs;
        row.viewCount = (row.viewCount || 0) + agg.viewCount;
        row.skipCount = (row.skipCount || 0) + agg.skipCount;
        if (agg.completed) row.completed = true;
        await row.save();
      }
    }

    if (req.log) req.log.info({ userId, accepted, duplicates }, 'impressions batch');
    res.json({ accepted, duplicates });
  } catch (err) {
    next(err);
  }
};

// ---------- POST /api/feed/interactions ----------
exports.recordInteraction = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      trailerId,
      watchTimeMs,
      liked,
      saved,
      shared,
      skipped,
      durationMs,
      idempotencyKey,
    } = req.body;
    if (!trailerId) return res.status(400).json({ error: 'trailerId required' });

    const trailer = await Trailer.findByPk(trailerId);
    if (!trailer) return res.status(404).json({ error: 'Trailer not found' });

    // Idempotency: if provided, record under trailer_impressions with a synthetic
    // marker so retries dedupe via the unique index.
    if (idempotencyKey) {
      const existing = await TrailerImpression.findOne({
        where: { idempotencyKey: `int:${idempotencyKey}` },
      });
      if (existing) {
        const state = await UserTrailerState.findOne({ where: { userId, trailerId } });
        return res.status(200).json({ duplicate: true, interaction: buildLegacyShape(state) });
      }
    }

    const completed =
      typeof watchTimeMs === 'number' && typeof durationMs === 'number' && durationMs > 0
        ? watchTimeMs / durationMs >= COMPLETION_THRESHOLD
        : undefined;

    // Write legacy Interaction for backwards-compat with existing queries.
    const [interaction, createdLegacy] = await Interaction.findOrCreate({
      where: { userId, trailerId },
      defaults: { userId, trailerId },
    });
    if (typeof watchTimeMs === 'number') {
      interaction.watchTimeMs = Math.max(interaction.watchTimeMs || 0, watchTimeMs);
    }
    if (typeof liked === 'boolean') interaction.liked = liked;
    if (typeof saved === 'boolean') interaction.saved = saved;
    if (typeof shared === 'boolean') interaction.shared = shared;
    if (typeof skipped === 'boolean') interaction.skipped = skipped;
    if (typeof completed === 'boolean') interaction.completed = completed;
    await interaction.save();

    // Upsert new user_trailer_state.
    const [state, createdState] = await UserTrailerState.findOrCreate({
      where: { userId, trailerId },
      defaults: { userId, trailerId },
    });
    const now = new Date();
    if (liked === true) state.likedAt = now;
    if (liked === false) state.likedAt = null;
    if (saved === true) state.savedAt = now;
    if (saved === false) state.savedAt = null;
    if (shared === true) state.sharedAt = now;
    if (typeof watchTimeMs === 'number') {
      state.lastWatchMs = watchTimeMs;
      state.totalWatchMs = (state.totalWatchMs || 0) + watchTimeMs;
    }
    if (typeof completed === 'boolean') state.completed = completed;
    await state.save();

    if (idempotencyKey) {
      try {
        await TrailerImpression.create({
          userId,
          trailerId,
          surface: 'fyp',
          watchMs: typeof watchTimeMs === 'number' ? watchTimeMs : 0,
          completed: !!completed,
          idempotencyKey: `int:${idempotencyKey}`,
        });
      } catch (e) {
        // duplicate — ignore.
      }
    }

    res.status(createdLegacy ? 201 : 200).json({ interaction });
  } catch (err) {
    next(err);
  }
};

function buildLegacyShape(state) {
  if (!state) return null;
  return {
    liked: !!state.likedAt,
    saved: !!state.savedAt,
    completed: !!state.completed,
    watchTimeMs: state.lastWatchMs || 0,
  };
}

// ---------- GET /api/feed/saved ----------
exports.getSaved = async (req, res, next) => {
  try {
    const saved = await UserTrailerState.findAll({
      where: { userId: req.user.id, savedAt: { [Op.ne]: null } },
      include: [{
        model: Trailer,
        as: 'trailer',
        include: [{ model: Game, as: 'game' }],
      }],
      order: [['saved_at', 'DESC']],
    });

    // Also fall back to legacy interactions for back-compat w/ older data.
    if (saved.length === 0) {
      const legacy = await Interaction.findAll({
        where: { userId: req.user.id, saved: true },
        include: [{
          model: Trailer,
          as: 'trailer',
          include: [{ model: Game, as: 'game' }],
        }],
        order: [['updatedAt', 'DESC']],
      });
      return res.json({ saved: legacy });
    }
    res.json({ saved });
  } catch (err) {
    next(err);
  }
};
