// Local disk storage driver. Keeps the existing Multer-to-disk flow working
// for dev without AWS credentials. The "presigned" URL is actually a pointer
// to our own multipart upload endpoint; the client detects the shape and
// falls back to the legacy multipart POST.

const path = require('path');
const { v4: uuidv4 } = require('uuid');

const UPLOAD_SUBDIR = 'videos';

function extFromContentType(contentType = '') {
  if (contentType.includes('webm')) return '.webm';
  if (contentType.includes('quicktime')) return '.mov';
  return '.mp4';
}

function buildKey({ trailerId, contentType }) {
  const ext = extFromContentType(contentType);
  return `${UPLOAD_SUBDIR}/${trailerId || uuidv4()}${ext}`;
}

async function createPresignedUpload({ key, contentType }) {
  // For local driver the "upload URL" is a pointer to our own multipart
  // endpoint. The client will fall back to a multipart POST when it sees
  // driver === 'local'.
  return {
    driver: 'local',
    uploadUrl: null, // client uses the legacy multipart endpoint
    key,
    contentType,
    method: 'POST_MULTIPART',
    expiresIn: 0,
  };
}

function getPublicUrl(key) {
  // Keys look like "videos/<id>.mp4". Maps to the Express static /uploads mount.
  return `/uploads/${key}`;
}

module.exports = {
  name: 'local',
  buildKey,
  createPresignedUpload,
  getPublicUrl,
};
