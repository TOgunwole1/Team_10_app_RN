const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Profile = sequelize.define('Profile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    field: 'user_id',
  },
  displayName: { type: DataTypes.STRING(100), field: 'display_name' },
  bio: { type: DataTypes.TEXT },
  avatarUrl: { type: DataTypes.STRING, field: 'avatar_url' },
  websiteUrl: { type: DataTypes.STRING, field: 'website_url' },
  location: { type: DataTypes.STRING(100) },
}, {
  tableName: 'profiles',
  underscored: true,
  timestamps: true,
});

module.exports = Profile;
