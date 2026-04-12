// Trailer controller: handles the S3/local-agnostic upload lifecycle.
//
// Flow:
//   1. POST /api/games/:id/trailers/init
//        - auth, ownership check, creates trailers row with status='uploading'
//        - returns { trailerId, uploadUrl, storageKey, driver, expiresIn }
//        - client PUTs the video binary to uploadUrl (s3) OR falls back to
//          the legacy multipart POST to /api/games/:id/trailers (local)
//   2. POST /api/games/:id/trailers/:trailerId/complete
//        - auth, ownership check, sets status='processing', enqueues
//          transcode job, returns updated trailer row
//   3. GET /api/trailers/:id
//        - public read when status='published'; otherwise creator/admin only

const { Game, Trailer } = require('../models');
const { getStorage } = require('../services/storage');
const { enqueueTranscode } = require('../services/transcode/queue');
// Ensure the in-process worker is registered on server boot.
require('../services/transcode/worker');

async function assertGameOwnership(req, res) {
  const game = await Game.findByPk(req.params.id);
  if (!game) {
    res.status(404).json({ error: 'Game not found' });
    return null;
  }
  if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }
  return game;
}

exports.initTrailer = async (req, res, next) => {
  try {
    const { contentType, contentLength, title } = req.body;
    if (!contentType) {
      return res.status(400).json({ error: 'contentType is required' });
    }

    const game = await assertGameOwnership(req, res);
    if (!game) return;

    const trailer = await Trailer.create({
      gameId: game.id,
      title: title || game.title,
      status: 'uploading',
    });

    const storage = getStorage();
    const storageKey = storage.buildKey({ trailerId: trailer.id, contentType });
    const presigned = await storage.createPresignedUpload({
      key: storageKey,
      contentType,
      contentLength,
    });

    // Remember the key so `complete` can map raw upload -> public URL.
    await trailer.update({ transcodeJobId: storageKey });

    req.log?.info(
      { trailerId: trailer.id, driver: presigned.driver, storageKey },
      'trailer init'
    );

    res.status(201).json({
      trailerId: trailer.id,
      storageKey,
      driver: presigned.driver,
      uploadUrl: presigned.uploadUrl,
      method: presigned.method,
      expiresIn: presigned.expiresIn,
      // Local-driver fallback endpoint the client should POST multipart to.
      localUploadUrl:
        presigned.driver === 'local'
          ? `/api/games/${game.id}/trailers/${trailer.id}/upload`
          : null,
    });
  } catch (err) {
    next(err);
  }
};

exports.completeTrailer = async (req, res, next) => {
  try {
    const game = await assertGameOwnership(req, res);
    if (!game) return;

    const trailer = await Trailer.findByPk(req.params.trailerId);
    if (!trailer || trailer.gameId !== game.id) {
      return res.status(404).json({ error: 'Trailer not found' });
    }

    // If the client hasn't already set videoUrl (s3 path), derive it from
    // the storage key we stashed in transcodeJobId during init.
    if (!trailer.videoUrl && trailer.transcodeJobId) {
      const storage = getStorage();
      trailer.videoUrl = storage.getPublicUrl(trailer.transcodeJobId);
    }

    trailer.status = 'processing';
    await trailer.save();

    const jobId = await enqueueTranscode(trailer.id);
    trailer.transcodeJobId = jobId;
    await trailer.save();

    // Wait a tick so the in-process worker has a chance to run and the
    // client's first poll sees either 'processing' or 'published'. We
    // intentionally don't await the worker here — the endpoint contract
    // is "enqueued", not "complete".

    req.log?.info({ trailerId: trailer.id, jobId }, 'trailer complete, transcode enqueued');

    res.json({ trailer });
  } catch (err) {
    next(err);
  }
};

// Local-driver fallback: accept the multipart upload directly and stash
// the file on disk via the existing multer middleware. The controller
// just records the file URL on the trailer row; the client then calls
// /complete as usual.
exports.localUpload = async (req, res, next) => {
  try {
    const game = await assertGameOwnership(req, res);
    if (!game) return;

    const trailer = await Trailer.findByPk(req.params.trailerId);
    if (!trailer || trailer.gameId !== game.id) {
      return res.status(404).json({ error: 'Trailer not found' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    trailer.videoUrl = `/uploads/videos/${req.file.filename}`;
    await trailer.save();
    res.json({ trailer });
  } catch (err) {
    next(err);
  }
};

exports.getTrailer = async (req, res, next) => {
  try {
    const trailer = await Trailer.findByPk(req.params.id);
    if (!trailer) return res.status(404).json({ error: 'Trailer not found' });

    // Public read when published; otherwise require the creator/admin.
    if (trailer.status !== 'published') {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      const game = await Game.findByPk(trailer.gameId);
      if (!game) return res.status(404).json({ error: 'Game not found' });
      if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    res.json({ trailer });
  } catch (err) {
    next(err);
  }
};
