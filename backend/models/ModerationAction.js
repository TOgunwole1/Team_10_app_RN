const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const ModerationAction = sequelize.define(
  'ModerationAction',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    adminId: { type: DataTypes.UUID, allowNull: false, field: 'admin_id' },
    targetType: { type: DataTypes.STRING, allowNull: false, field: 'target_type' },
    targetId: { type: DataTypes.UUID, allowNull: false, field: 'target_id' },
    action: { type: DataTypes.STRING, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
  },
  {
    tableName: 'moderation_actions',
    underscored: true,
    timestamps: true,
    updatedAt: false,
  }
);

module.exports = ModerationAction;
