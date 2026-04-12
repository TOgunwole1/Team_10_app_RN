const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Follow = sequelize.define('Follow', {
  followerId: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    field: 'follower_id',
  },
  creatorId: {
    type: DataTypes.UUID,
    allowNull: false,
    primaryKey: true,
    field: 'creator_id',
  },
}, {
  tableName: 'follows',
  underscored: true,
  timestamps: true,
  updatedAt: false,
  indexes: [
    { fields: ['follower_id'] },
    { fields: ['creator_id'] },
  ],
});

module.exports = Follow;
