'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const dialect = queryInterface.sequelize.getDialect();

    // ---- trailer_impressions ----
    await queryInterface.createTable('trailer_impressions', {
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
      session_id: { type: Sequelize.STRING(64), allowNull: true },
      surface: {
        type: dialect === 'postgres'
          ? Sequelize.ENUM('fyp', 'profile', 'game')
          : Sequelize.STRING(16),
        allowNull: false,
        defaultValue: 'fyp',
      },
      shown_at: { type: Sequelize.DATE, allowNull: true },
      exited_at: { type: Sequelize.DATE, allowNull: true },
      watch_ms: { type: Sequelize.INTEGER, defaultValue: 0 },
      completed: { type: Sequelize.BOOLEAN, defaultValue: false },
      muted: { type: Sequelize.BOOLEAN, defaultValue: false },
      app_version: { type: Sequelize.STRING(32), allowNull: true },
      device: { type: Sequelize.STRING(64), allowNull: true },
      idempotency_key: { type: Sequelize.STRING(128), allowNull: true },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('trailer_impressions', ['user_id'], {
      name: 'trailer_impressions_user_id_idx',
    });
    await queryInterface.addIndex('trailer_impressions', ['trailer_id'], {
      name: 'trailer_impressions_trailer_id_idx',
    });
    await queryInterface.addIndex('trailer_impressions', ['user_id', 'trailer_id'], {
      name: 'trailer_impressions_user_trailer_idx',
    });
    await queryInterface.addIndex('trailer_impressions', ['shown_at'], {
      name: 'trailer_impressions_shown_at_idx',
    });
    await queryInterface.addIndex('trailer_impressions', ['idempotency_key'], {
      name: 'trailer_impressions_idempotency_key_uniq',
      unique: true,
    });

    // ---- user_trailer_state ----
    await queryInterface.createTable('user_trailer_state', {
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      trailer_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'trailers', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      liked_at: { type: Sequelize.DATE, allowNull: true },
      saved_at: { type: Sequelize.DATE, allowNull: true },
      shared_at: { type: Sequelize.DATE, allowNull: true },
      last_watch_ms: { type: Sequelize.INTEGER, defaultValue: 0 },
      total_watch_ms: { type: Sequelize.INTEGER, defaultValue: 0 },
      view_count: { type: Sequelize.INTEGER, defaultValue: 0 },
      skip_count: { type: Sequelize.INTEGER, defaultValue: 0 },
      completed: { type: Sequelize.BOOLEAN, defaultValue: false },
      updated_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('user_trailer_state', ['user_id', 'liked_at'], {
      name: 'user_trailer_state_user_liked_idx',
    });
    await queryInterface.addIndex('user_trailer_state', ['user_id', 'saved_at'], {
      name: 'user_trailer_state_user_saved_idx',
    });

    // ---- follows ----
    await queryInterface.createTable('follows', {
      follower_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      creator_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: 'users', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      created_at: { type: Sequelize.DATE, allowNull: false },
    });
    await queryInterface.addIndex('follows', ['follower_id'], { name: 'follows_follower_idx' });
    await queryInterface.addIndex('follows', ['creator_id'], { name: 'follows_creator_idx' });

    // ---- Backfill existing interactions -> user_trailer_state ----
    try {
      const [rows] = await queryInterface.sequelize.query(
        'SELECT user_id, trailer_id, watch_time_ms, liked, saved, completed, updated_at FROM interactions'
      );
      if (Array.isArray(rows) && rows.length > 0) {
        const now = new Date();
        const backfill = rows.map((r) => ({
          user_id: r.user_id,
          trailer_id: r.trailer_id,
          liked_at: r.liked ? (r.updated_at || now) : null,
          saved_at: r.saved ? (r.updated_at || now) : null,
          shared_at: null,
          last_watch_ms: r.watch_time_ms || 0,
          total_watch_ms: r.watch_time_ms || 0,
          view_count: r.watch_time_ms && r.watch_time_ms > 0 ? 1 : 0,
          skip_count: 0,
          completed: !!r.completed,
          updated_at: r.updated_at || now,
        }));
        await queryInterface.bulkInsert('user_trailer_state', backfill);
      }
    } catch (e) {
      // interactions table may not exist in fresh installs; skip silently.
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('follows');
    await queryInterface.dropTable('user_trailer_state');
    await queryInterface.dropTable('trailer_impressions');
    const dialect = queryInterface.sequelize.getDialect();
    if (dialect === 'postgres') {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_trailer_impressions_surface";');
    }
  },
};
