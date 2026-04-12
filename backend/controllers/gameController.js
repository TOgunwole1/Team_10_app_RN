const { Game, Trailer, User } = require('../models');

exports.listGames = async (req, res, next) => {
  try {
    const { genre, status, creatorId } = req.query;
    const where = {};
    if (genre) where.genre = genre;
    if (status) where.status = status;
    if (creatorId) where.creatorId = creatorId;

    const games = await Game.findAll({
      where,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'username'] },
        { model: Trailer, as: 'trailers' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json({ games });
  } catch (err) {
    next(err);
  }
};

exports.getGame = async (req, res, next) => {
  try {
    const game = await Game.findByPk(req.params.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'username'] },
        { model: Trailer, as: 'trailers' },
      ],
    });
    if (!game) return res.status(404).json({ error: 'Game not found' });
    res.json({ game });
  } catch (err) {
    next(err);
  }
};

exports.createGame = async (req, res, next) => {
  try {
    const { title, description, genre, price, status } = req.body;
    const game = await Game.create({
      creatorId: req.user.id,
      title,
      description,
      genre,
      price,
      status,
    });
    res.status(201).json({ game });
  } catch (err) {
    next(err);
  }
};

exports.updateGame = async (req, res, next) => {
  try {
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    const { title, description, genre, price, status } = req.body;
    Object.assign(game, {
      title: title ?? game.title,
      description: description ?? game.description,
      genre: genre ?? game.genre,
      price: price ?? game.price,
      status: status ?? game.status,
    });
    await game.save();
    res.json({ game });
  } catch (err) {
    next(err);
  }
};

exports.deleteGame = async (req, res, next) => {
  try {
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await game.destroy();
    res.json({ message: 'Game deleted' });
  } catch (err) {
    next(err);
  }
};

exports.uploadCover = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    game.coverImageUrl = `/uploads/images/${req.file.filename}`;
    await game.save();
    res.json({ game });
  } catch (err) {
    next(err);
  }
};

exports.uploadTrailer = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const game = await Game.findByPk(req.params.id);
    if (!game) return res.status(404).json({ error: 'Game not found' });
    if (game.creatorId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const trailer = await Trailer.create({
      gameId: game.id,
      title: req.body.title || game.title,
      videoUrl: `/uploads/videos/${req.file.filename}`,
      durationSeconds: req.body.durationSeconds || null,
    });
    res.status(201).json({ trailer });
  } catch (err) {
    next(err);
  }
};
