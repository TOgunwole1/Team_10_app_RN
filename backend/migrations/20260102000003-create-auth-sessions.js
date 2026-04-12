'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const dialect = queryInterface.sequelize.getDialect();
    const jsonType = dialect === 'sqlite' ? Sequelize.TEXT : Sequelize.JSONB;

    await queryInterface.createTable('auth_sessions', {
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
        onDelete: 'CASCADE',
      },
      refresh_token_hash: { type: Sequelize.STRING, allowNull: false },
      family_id: { type: Sequelize.UUID, allowNull: false },
      device_info: { type: jsonType, allowNull: true },
      ip: { type: Sequelize.STRING, allowNull: true },
      user_agent: { type: Sequelize.STRING, allowNull: true },
      expires_at: { type: Sequelize.DATE, allowNull: false },
      revoked_at: { type: Sequelize.DATE, allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });

    await queryInterface.addIndex('auth_sessions', ['user_id']);
    await queryInterface.addIndex('auth_sessions', ['family_id']);
    await queryInterface.addIndex('auth_sessions', ['refresh_token_hash']);

    // Additive columns on users — deprecate refresh_token column (leave in place),
    // add settings, deleted_at, banned_at.
    const tableDesc = await queryInterface.describeTable('users');
    if (!tableDesc.settings) {
      await queryInterface.addColumn('users', 'settings', {
        type: jsonType,
        allowNull: true,
      });
    }
    if (!tableDesc.deleted_at) {
      await queryInterface.addColumn('users', 'deleted_at', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
    if (!tableDesc.banned_at) {
      await queryInterface.addColumn('users', 'banned_at', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.dropTable('auth_sessions');
    const tableDesc = await queryInterface.describeTable('users');
    if (tableDesc.settings) await queryInterface.removeColumn('users', 'settings');
    if (tableDesc.deleted_at) await queryInterface.removeColumn('users', 'deleted_at');
    if (tableDesc.banned_at) await queryInterface.removeColumn('users', 'banned_at');
  },
};
