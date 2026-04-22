const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const isSqlite = sequelize.getDialect() === 'sqlite';

const Order = sequelize.define('Order', {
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
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  tax: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: isSqlite
      ? DataTypes.STRING
      : DataTypes.ENUM('pending', 'paid', 'failed', 'refunded'),
    defaultValue: 'pending',
  },
  emailSent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'email_sent',
  },
  emailError: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'email_error',
  },
}, {
  tableName: 'orders',
  underscored: true,
  timestamps: true,
});

module.exports = Order;
