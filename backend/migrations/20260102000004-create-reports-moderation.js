'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('reports', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      reporter_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      target_type: {
        type: Sequelize.ENUM('trailer', 'game', 'user'),
        allowNull: false,
      },
      target_id: { type: Sequelize.UUID, allowNull: false },
      reason: { type: Sequelize.STRING, allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      status: {
        type: Sequelize.ENUM('open', 'reviewing', 'resolved', 'dismissed'),
        allowNull: false,
        defaultValue: 'open',
      },
      resolved_by: { type: Sequelize.UUID, allowNull: true },
      resolved_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('reports', ['target_type', 'target_id']);
    await queryInterface.addIndex('reports', ['status']);

    await queryInterface.createTable('moderation_actions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      admin_id: { type: Sequelize.UUID, allowNull: false },
      target_type: { type: Sequelize.STRING, allowNull: false },
      target_id: { type: Sequelize.UUID, allowNull: false },
      action: { type: Sequelize.STRING, allowNull: false },
      notes: { type: Sequelize.TEXT, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('moderation_actions', ['target_type', 'target_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('moderation_actions');
    await queryInterface.dropTable('reports');
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_reports_target_type";');
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_reports_status";');
    }
  },
};
