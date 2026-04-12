const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Trailer = sequelize.define('Trailer', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  gameId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'game_id',
  },
  title: { type: DataTypes.STRING(150) },
  videoUrl: {
    // Historically required; keep writable but allow null while an upload
    // is in flight. The `status` field is the source of truth now.
    type: DataTypes.STRING,
    allowNull: true,
    field: 'video_url',
  },
  thumbnailUrl: { type: DataTypes.STRING, field: 'thumbnail_url' },
  durationSeconds: { type: DataTypes.INTEGER, field: 'duration_seconds' },

  // Media pipeline extensions (see 20260102000002-extend-trailers-media.js)
  status: {
    type: DataTypes.ENUM('uploading', 'processing', 'published', 'rejected', 'removed'),
    allowNull: false,
    defaultValue: 'uploading',
  },
  hlsUrl: { type: DataTypes.STRING, field: 'hls_url' },
  mp4Url: { type: DataTypes.STRING, field: 'mp4_url' },
  posterUrl: { type: DataTypes.STRING, field: 'poster_url' },
  previewGifUrl: { type: DataTypes.STRING, field: 'preview_gif_url' },
  durationMs: { type: DataTypes.INTEGER, field: 'duration_ms' },
  width: { type: DataTypes.INTEGER },
  height: { type: DataTypes.INTEGER },
  transcodeJobId: { type: DataTypes.STRING, field: 'transcode_job_id' },
}, {
  tableName: 'trailers',
  underscored: true,
  timestamps: true,
});

module.exports = Trailer;
