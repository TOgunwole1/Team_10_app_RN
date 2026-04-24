const { Report, ModerationAction, Trailer, User } = require('../models');

exports.createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason, notes } = req.body || {};
    if (!targetType || !targetId || !reason) {
      return res.status(400).json({ error: 'targetType, targetId, reason required' });
    }
    if (!['trailer', 'game', 'user'].includes(targetType)) {
      return res.status(400).json({ error: 'Invalid targetType' });
    }
    const report = await Report.create({
      reporterId: req.user.id,
      targetType,
      targetId,
      reason,
      notes: notes || null,
    });
    (req.log || console).info(
      { reportId: report.id, targetType, targetId },
      'report_created'
    );
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
};

exports.listReports = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    const reports = await Report.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 200,
    });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

exports.moderateTrailer = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { action, notes } = req.body || {};
    const allowed = ['rejected', 'removed', 'published'];
    if (!allowed.includes(action)) {
      return res.status(400).json({ error: `action must be one of ${allowed.join(',')}` });
    }
    const trailer = await Trailer.findByPk(id);
    if (!trailer) return res.status(404).json({ error: 'Trailer not found' });

    // Only set status if the trailer model has the column (media-pipeline owned).
    if ('status' in trailer.dataValues || trailer.rawAttributes?.status) {
      trailer.status = action;
      try { await trailer.save(); } catch (e) { /* schema may not yet have column */ }
    }

    await ModerationAction.create({
      adminId: req.user.id,
      targetType: 'trailer',
      targetId: id,
      action,
      notes: notes || null,
    });
    (req.log || console).info(
      { adminId: req.user.id, trailerId: id, action },
      'moderation_action'
    );
    res.json({ trailerId: id, action });
  } catch (err) {
    next(err);
  }
};

exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'username', 'email', 'role', 'bannedAt', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 500,
    });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

exports.banUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { notes } = req.body || {};
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.bannedAt = new Date();
    await user.save();
    await ModerationAction.create({
      adminId: req.user.id,
      targetType: 'user',
      targetId: id,
      action: 'ban',
      notes: notes || null,
    });
    (req.log || console).info({ adminId: req.user.id, bannedUserId: id }, 'user_banned');
    res.json({ userId: id, bannedAt: user.bannedAt });
  } catch (err) {
    next(err);
  }
};
