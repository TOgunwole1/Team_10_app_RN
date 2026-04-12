const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const UserTrailerState = sequelize.define('UserTrailerState', {
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    field: 'user_id',
  },
  trailerId: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    field: 'trailer_id',
  },
  likedAt: { type: DataTypes.DATE, field: 'liked_at' },
  savedAt: { type: DataTypes.DATE, field: 'saved_at' },
  sharedAt: { type: DataTypes.DATE, field: 'shared_at' },
  lastWatchMs: { type: DataTypes.INTEGER, defaultValue: 0, field: 'last_watch_ms' },
  totalWatchMs: { type: DataTypes.INTEGER, defaultValue: 0, field: 'total_watch_ms' },
  viewCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'view_count' },
  skipCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'skip_count' },
  completed: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'user_trailer_state',
  underscored: true,
  timestamps: true,
  createdAt: false,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['trailer_id'] },
    { fields: ['user_id', 'liked_at'] },
    { fields: ['user_id', 'saved_at'] },
  ],
});

module.exports = UserTrailerState;
