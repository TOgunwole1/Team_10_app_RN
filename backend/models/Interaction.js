const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Interaction = sequelize.define('Interaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
  trailerId: { type: DataTypes.UUID, allowNull: false, field: 'trailer_id' },
  watchTimeMs: { type: DataTypes.INTEGER, defaultValue: 0, field: 'watch_time_ms' },
  liked: { type: DataTypes.BOOLEAN, defaultValue: false },
  saved: { type: DataTypes.BOOLEAN, defaultValue: false },
  shared: { type: DataTypes.BOOLEAN, defaultValue: false },
  skipped: { type: DataTypes.BOOLEAN, defaultValue: false },
  completed: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'interactions',
  underscored: true,
  timestamps: true,
  indexes: [
    { fields: ['user_id'] },
    { fields: ['trailer_id'] },
    { fields: ['user_id', 'trailer_id'] },
  ],
});

module.exports = Interaction;
