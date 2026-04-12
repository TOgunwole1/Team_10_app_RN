const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Report = sequelize.define(
  'Report',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    reporterId: { type: DataTypes.UUID, allowNull: false, field: 'reporter_id' },
    targetType: {
      type: DataTypes.ENUM('trailer', 'game', 'user'),
      allowNull: false,
      field: 'target_type',
    },
    targetId: { type: DataTypes.UUID, allowNull: false, field: 'target_id' },
    reason: { type: DataTypes.STRING, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    status: {
      type: DataTypes.ENUM('open', 'reviewing', 'resolved', 'dismissed'),
      allowNull: false,
      defaultValue: 'open',
    },
    resolvedBy: { type: DataTypes.UUID, allowNull: true, field: 'resolved_by' },
    resolvedAt: { type: DataTypes.DATE, allowNull: true, field: 'resolved_at' },
  },
  {
    tableName: 'reports',
    underscored: true,
    timestamps: true,
  }
);

module.exports = Report;
