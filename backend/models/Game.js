const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Game = sequelize.define('Game', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  creatorId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'creator_id',
  },
  title: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  description: { type: DataTypes.TEXT },
  genre: { type: DataTypes.STRING(50) },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  coverImageUrl: { type: DataTypes.STRING, field: 'cover_image_url' },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'archived'),
    defaultValue: 'draft',
  },
}, {
  tableName: 'games',
  underscored: true,
  timestamps: true,
});

module.exports = Game;
