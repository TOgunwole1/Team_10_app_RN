const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const isSqlite = sequelize.getDialect() === 'sqlite';

const AuthSession = sequelize.define(
  'AuthSession',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    refreshTokenHash: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'refresh_token_hash',
    },
    familyId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'family_id',
    },
    deviceInfo: {
      type: isSqlite ? DataTypes.TEXT : DataTypes.JSONB,
      allowNull: true,
      field: 'device_info',
      get() {
        const raw = this.getDataValue('deviceInfo');
        if (!raw) return null;
        if (typeof raw === 'object') return raw;
        try { return JSON.parse(raw); } catch { return null; }
      },
      set(val) {
        if (val == null) return this.setDataValue('deviceInfo', null);
        this.setDataValue('deviceInfo', isSqlite ? JSON.stringify(val) : val);
      },
    },
    ip: { type: DataTypes.STRING, allowNull: true },
    userAgent: { type: DataTypes.STRING, allowNull: true, field: 'user_agent' },
    expiresAt: { type: DataTypes.DATE, allowNull: false, field: 'expires_at' },
    revokedAt: { type: DataTypes.DATE, allowNull: true, field: 'revoked_at' },
  },
  {
    tableName: 'auth_sessions',
    underscored: true,
    timestamps: true,
  }
);

module.exports = AuthSession;
