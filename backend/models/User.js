const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
let argon2;
try { argon2 = require('argon2'); } catch { argon2 = null; }
const { sequelize } = require('../config/db');

const isSqlite = sequelize.getDialect() === 'sqlite';

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: { len: [3, 50] },
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'password_hash',
  },
  googleId: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true,
    field: 'google_id',
  },
  avatarUrl: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'avatar_url',
  },
  role: {
    type: DataTypes.ENUM('user', 'creator', 'admin'),
    defaultValue: 'user',
  },
  // DEPRECATED: no longer read/written. Kept until a future migration drops it.
  // Session state now lives in `auth_sessions`.
  refreshToken: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'refresh_token',
  },
  settings: {
    type: isSqlite ? DataTypes.TEXT : DataTypes.JSONB,
    allowNull: true,
    get() {
      const raw = this.getDataValue('settings');
      if (!raw) return {};
      if (typeof raw === 'object') return raw;
      try { return JSON.parse(raw); } catch { return {}; }
    },
    set(val) {
      if (val == null) return this.setDataValue('settings', null);
      this.setDataValue('settings', isSqlite ? JSON.stringify(val) : val);
    },
  },
  deletedAt: { type: DataTypes.DATE, allowNull: true, field: 'deleted_at' },
  bannedAt: { type: DataTypes.DATE, allowNull: true, field: 'banned_at' },
}, {
  tableName: 'users',
  underscored: true,
  timestamps: true,
});

User.prototype.validatePassword = async function (password) {
  if (!this.passwordHash) return false;
  if (this.passwordHash.startsWith('$argon2')) {
    if (!argon2) return false;
    try { return await argon2.verify(this.passwordHash, password); } catch { return false; }
  }
  return bcrypt.compare(password, this.passwordHash);
};

User.hashPassword = async function (password) {
  if (argon2) {
    return argon2.hash(password, { type: argon2.argon2id });
  }
  return bcrypt.hash(password, 12);
};

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.passwordHash;
  delete values.refreshToken;
  return values;
};

module.exports = User;
