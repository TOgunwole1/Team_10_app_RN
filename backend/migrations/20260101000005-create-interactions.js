'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('interactions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      trailer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'trailers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      watch_time_ms: { type: Sequelize.INTEGER, defaultValue: 0 },
      liked: { type: Sequelize.BOOLEAN, defaultValue: false },
      saved: { type: Sequelize.BOOLEAN, defaultValue: false },
      shared: { type: Sequelize.BOOLEAN, defaultValue: false },
      skipped: { type: Sequelize.BOOLEAN, defaultValue: false },
      completed: { type: Sequelize.BOOLEAN, defaultValue: false },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('interactions', ['user_id'], {
      name: 'interactions_user_id_idx',
    });
    await queryInterface.addIndex('interactions', ['trailer_id'], {
      name: 'interactions_trailer_id_idx',
    });
    await queryInterface.addIndex('interactions', ['user_id', 'trailer_id'], {
      name: 'interactions_user_id_trailer_id_idx',
    });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('interactions', 'interactions_user_id_trailer_id_idx');
    await queryInterface.removeIndex('interactions', 'interactions_trailer_id_idx');
    await queryInterface.removeIndex('interactions', 'interactions_user_id_idx');
    await queryInterface.dropTable('interactions');
  },
};
