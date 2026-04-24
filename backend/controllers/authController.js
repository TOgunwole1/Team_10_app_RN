const crypto = require('crypto');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
const { validationResult } = require('express-validator');
const { OAuth2Client } = require('google-auth-library');
const { Op } = require('sequelize');
const { User, Profile, AuthSession, sequelize } = require('../models');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const { signAccessToken } = require('../middleware/auth');

const REFRESH_TTL_DAYS = Number(process.env.REFRESH_TTL_DAYS || 30);

const tokenPayload = (user) => ({
  id: user.id,
  sub: user.id,
  email: user.email,
  role: user.role,
  username: user.username,
  role: user.role,
});

const generateRefreshToken = () => crypto.randomBytes(32).toString('hex');

const hashRefreshToken = (raw) => bcrypt.hash(raw, 10);

const extractDeviceMeta = (req) => ({
  ip: req.ip,
  userAgent: (req.headers['user-agent'] || '').slice(0, 500),
  deviceInfo: req.body && req.body.deviceInfo ? req.body.deviceInfo : null,
});

const createSession = async (user, req, { familyId, transaction } = {}) => {
  const rawToken = generateRefreshToken();
  const tokenHash = await hashRefreshToken(rawToken);
  const meta = extractDeviceMeta(req);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);

  const session = await AuthSession.create(
    {
      userId: user.id,
      refreshTokenHash: tokenHash,
      familyId: familyId || uuidv4(),
      deviceInfo: meta.deviceInfo,
      ip: meta.ip,
      userAgent: meta.userAgent,
      expiresAt,
    },
    { transaction }
  );
  return { session, rawToken };
};

const issueTokensAndRespond = async (user, req, res, status = 200) => {
  const { session, rawToken } = await createSession(user, req);
  const accessToken = signAccessToken(tokenPayload(user));
  res.status(status).json({
    user,
    accessToken,
    refreshToken: rawToken,
    sessionId: session.id,
  });
};

exports.register = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const t = await sequelize.transaction();
  try {
    const { username, email, password, role } = req.body;
    const existing = await User.findOne({ where: { email }, transaction: t });
    if (existing) {
      await t.rollback();
      return res.status(409).json({ error: 'Email already registered' });
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create(
      { username, email, passwordHash, role: role === 'creator' ? 'creator' : 'user' },
      { transaction: t }
    );
    await Profile.create({ userId: user.id, displayName: username }, { transaction: t });
    await t.commit();

    await issueTokensAndRespond(user, req, res, 201);
  } catch (err) {
    if (t && !t.finished) await t.rollback();
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user || user.deletedAt) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.bannedAt) return res.status(403).json({ error: 'Account banned' });

    const ok = await user.validatePassword(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    // Argon2 rehash path: legacy bcrypt users get transparently migrated.
    if (user.passwordHash && !user.passwordHash.startsWith('$argon2')) {
      try {
        const newHash = await User.hashPassword(password);
        if (newHash.startsWith('$argon2')) {
          user.passwordHash = newHash;
          await user.save();
        }
      } catch (e) {
        (req.log || console).warn({ err: e }, 'argon2 rehash failed');
      }
    }

    await issueTokensAndRespond(user, req, res);
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken, userId } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'Refresh token required' });

    // Find candidate sessions. If userId hint provided, scope; else we have to
    // scan all non-revoked sessions — prefer the hint in practice.
    const where = { revokedAt: null };
    if (userId) where.userId = userId;
    const sessions = await AuthSession.findAll({ where, limit: 200, order: [['createdAt', 'DESC']] });

    let matched = null;
    for (const s of sessions) {
      // eslint-disable-next-line no-await-in-loop
      if (await bcrypt.compare(refreshToken, s.refreshTokenHash)) {
        matched = s;
        break;
      }
    }

    // If no live match, check revoked sessions for reuse detection.
    if (!matched) {
      const revokedWhere = { revokedAt: { [Op.ne]: null } };
      if (userId) revokedWhere.userId = userId;
      const revoked = await AuthSession.findAll({
        where: revokedWhere,
        limit: 200,
        order: [['updatedAt', 'DESC']],
      });
      for (const s of revoked) {
        // eslint-disable-next-line no-await-in-loop
        if (await bcrypt.compare(refreshToken, s.refreshTokenHash)) {
          // REUSE DETECTED: revoke entire family.
          await AuthSession.update(
            { revokedAt: new Date() },
            { where: { familyId: s.familyId, revokedAt: null } }
          );
          (req.log || console).warn(
            { familyId: s.familyId, userId: s.userId },
            'auth_token_reuse_detected'
          );
          return res.status(401).json({ error: 'Refresh token reuse detected' });
        }
      }
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    if (matched.expiresAt && matched.expiresAt.getTime() < Date.now()) {
      return res.status(401).json({ error: 'Refresh token expired' });
    }

    const user = await User.findByPk(matched.userId);
    if (!user || user.deletedAt || user.bannedAt) {
      return res.status(401).json({ error: 'Invalid refresh token' });
    }

    // Rotate: revoke old, create new session in same family.
    matched.revokedAt = new Date();
    await matched.save();
    const { rawToken, session } = await createSession(user, req, { familyId: matched.familyId });
    const accessToken = signAccessToken(tokenPayload(user));
    res.json({ accessToken, refreshToken: rawToken, sessionId: session.id });
  } catch (err) {
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};
    if (refreshToken) {
      const sessions = await AuthSession.findAll({
        where: { userId: req.user.id, revokedAt: null },
      });
      for (const s of sessions) {
        // eslint-disable-next-line no-await-in-loop
        if (await bcrypt.compare(refreshToken, s.refreshTokenHash)) {
          s.revokedAt = new Date();
          // eslint-disable-next-line no-await-in-loop
          await s.save();
          break;
        }
      }
    }
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

exports.logoutAll = async (req, res, next) => {
  try {
    await AuthSession.update(
      { revokedAt: new Date() },
      { where: { userId: req.user.id, revokedAt: null } }
    );
    res.json({ message: 'All sessions revoked' });
  } catch (err) {
    next(err);
  }
};

exports.listSessions = async (req, res, next) => {
  try {
    const now = new Date();
    const sessions = await AuthSession.findAll({
      where: {
        userId: req.user.id,
        revokedAt: null,
        expiresAt: { [Op.gt]: now },
      },
      order: [['createdAt', 'DESC']],
      attributes: ['id', 'deviceInfo', 'ip', 'userAgent', 'createdAt', 'expiresAt'],
    });
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

exports.googleSignIn = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { idToken } = req.body;
    if (!idToken) {
      await t.rollback();
      return res.status(400).json({ error: 'idToken is required' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email_verified) {
      await t.rollback();
      return res.status(401).json({ error: 'Google account not verified' });
    }

    const { sub: googleId, email, name, picture } = payload;

    let user = await User.findOne({ where: { googleId }, transaction: t });
    if (!user) {
      user = await User.findOne({ where: { email }, transaction: t });
      if (user) {
        user.googleId = googleId;
        if (!user.avatarUrl && picture) user.avatarUrl = picture;
        await user.save({ transaction: t });
      } else {
        const baseUsername = (name || email.split('@')[0])
          .toLowerCase()
          .replace(/[^a-z0-9_]/g, '')
          .slice(0, 40) || `user${Date.now()}`;
        let username = baseUsername;
        let suffix = 0;
        // eslint-disable-next-line no-await-in-loop
        while (await User.findOne({ where: { username }, transaction: t })) {
          suffix += 1;
          username = `${baseUsername}${suffix}`;
        }

        user = await User.create(
          { username, email, googleId, avatarUrl: picture, role: 'user' },
          { transaction: t }
        );
        await Profile.create(
          { userId: user.id, displayName: name || username, avatarUrl: picture },
          { transaction: t }
        );
      }
    }
    await t.commit();

    await issueTokensAndRespond(user, req, res);
  } catch (err) {
    if (t && !t.finished) await t.rollback();
    if (err.message && err.message.includes('Token used too')) {
      return res.status(401).json({ error: 'Invalid Google token' });
    }
    next(err);
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, { include: [{ model: Profile, as: 'profile' }] });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const current = user.settings || {};
    const next_ = { ...current, ...(req.body || {}) };
    user.settings = next_;
    await user.save();
    res.json({ settings: user.settings });
  } catch (err) {
    next(err);
  }
};

exports.deleteMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.email = `deleted+${user.id}@example.com`;
    user.passwordHash = null;
    user.googleId = null;
    user.deletedAt = new Date();
    await user.save();

    await AuthSession.update(
      { revokedAt: new Date() },
      { where: { userId: user.id, revokedAt: null } }
    );
    (req.log || console).info({ userId: user.id }, 'gdpr_user_deleted');
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};
