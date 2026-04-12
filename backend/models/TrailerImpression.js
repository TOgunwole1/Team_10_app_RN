const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const TrailerImpression = sequelize.define('TrailerImpression', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
  trailerId: { type: DataTypes.UUID, allowNull: false, field: 'trailer_id' },
  sessionId: { type: DataTypes.STRING(64), field: 'session_id' },
  surface: {
    type: DataTypes.ENUM('fyp', 'profile', 'game'),
    allowNull: false,
    defaultValue: 'fyp',
  },
  shownAt: { type: DataTypes.DATE, field: 'shown_at' },
  exitedAt: { type: DataTypes.DATE, field: 'exited_at' },
  watchMs: { type: DataTypes.INTEGER, defaultValue: 0, field: 'watch_ms' },
  completed: { type: DataTypes.BOOLEAN, defaultValue: false },
  muted: { type: DataTypes.BOOLEAN, defaultValue: false },
  appVersion: { type: DataTypes.STRING(32), field: 'app_version' },
  device: { type: DataTypes.STRING(64) },
  idempotencyKey: { type: DataTypes.STRING(128), field: 'idempotency_key' },
}, {
  tableName: 'trailer_impressions',
  underscored: true,
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['trailer_id'] },
    { fields: ['user_id', 'trailer_id'] },
    { fields: ['idempotency_key'], unique: true },
    { fields: ['shown_at'] },
  ],
});

module.exports = TrailerImpression;
