// S3 storage driver. Uses @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner
// to hand back a presigned PUT URL for direct browser/client upload. A
// single PUT handles up to ~500MB; if we later need >5GB or resumable
// uploads we can swap in CreateMultipartUpload + presigned part URLs.

const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { v4: uuidv4 } = require('uuid');

const region = process.env.S3_REGION || process.env.AWS_REGION || 'us-east-1';
const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
const cdnBase = process.env.CDN_BASE_URL || '';

let _client;
function client() {
  if (!_client) {
    _client = new S3Client({ region });
  }
  return _client;
}

function extFromContentType(contentType = '') {
  if (contentType.includes('webm')) return '.webm';
  if (contentType.includes('quicktime')) return '.mov';
  return '.mp4';
}

function buildKey({ trailerId, contentType }) {
  const ext = extFromContentType(contentType);
  return `trailers/raw/${trailerId || uuidv4()}${ext}`;
}

async function createPresignedUpload({ key, contentType, contentLength }) {
  if (!bucket) {
    throw new Error('S3_BUCKET env var is required for STORAGE_DRIVER=s3');
  }
  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: contentLength,
  });
  const uploadUrl = await getSignedUrl(client(), cmd, { expiresIn: 3600 });
  return {
    driver: 's3',
    uploadUrl,
    key,
    contentType,
    method: 'PUT',
    expiresIn: 3600,
  };
}

function getPublicUrl(key) {
  if (cdnBase) {
    return `${cdnBase.replace(/\/$/, '')}/${key}`;
  }
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

module.exports = {
  name: 's3',
  buildKey,
  createPresignedUpload,
  getPublicUrl,
};
