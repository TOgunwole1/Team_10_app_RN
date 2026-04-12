'use strict';

// Additive migration: extend `trailers` with media pipeline fields.
// Never modify existing migrations — this is layered on top of
// 20260101000004-create-trailers.js.

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('trailers');

    const addIfMissing = async (name, spec) => {
      if (!table[name]) {
        await queryInterface.addColumn('trailers', name, spec);
      }
    };

    // SQLite (dev/test) does not support native ENUMs; Sequelize emulates
    // ENUM with a CHECK constraint there. On Postgres this creates a real
    // enum type. Either way, sequelize picks the right DDL.
    await addIfMissing('status', {
      type: Sequelize.ENUM('uploading', 'processing', 'published', 'rejected', 'removed'),
      allowNull: false,
      defaultValue: 'uploading',
    });

    await addIfMissing('hls_url', { type: Sequelize.STRING, allowNull: true });
    await addIfMissing('mp4_url', { type: Sequelize.STRING, allowNull: true });
    await addIfMissing('poster_url', { type: Sequelize.STRING, allowNull: true });
    await addIfMissing('preview_gif_url', { type: Sequelize.STRING, allowNull: true });
    await addIfMissing('duration_ms', { type: Sequelize.INTEGER, allowNull: true });
    await addIfMissing('width', { type: Sequelize.INTEGER, allowNull: true });
    await addIfMissing('height', { type: Sequelize.INTEGER, allowNull: true });
    await addIfMissing('transcode_job_id', { type: Sequelize.STRING, allowNull: true });

    // Existing rows are real uploaded trailers; mark them published so the
    // feed keeps showing them.
    await queryInterface.sequelize.query(
      "UPDATE trailers SET status = 'published' WHERE status = 'uploading'"
    );
  },

  async down(queryInterface, Sequelize) {
    const drop = async (name) => {
      try {
        await queryInterface.removeColumn('trailers', name);
      } catch (_) {
        /* column may already be gone */
      }
    };

    await drop('transcode_job_id');
    await drop('height');
    await drop('width');
    await drop('duration_ms');
    await drop('preview_gif_url');
    await drop('poster_url');
    await drop('mp4_url');
    await drop('hls_url');
    await drop('status');

    // Postgres: drop the enum type that sequelize auto-created.
    if (queryInterface.sequelize.getDialect() === 'postgres') {
      await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_trailers_status";');
    }
  },
};
