// In-memory cache abstraction. Can be swapped for Redis later by keeping the
// same surface: get, set, del, addSeen, getSeen.
//
// Keys are plain strings. Values are JSON-serializable. TTLs in ms.
// `seen` tracks recently-shown trailer IDs per user for a window (24h default).

const store = new Map(); // key -> { value, expiresAt }
const seenStore = new Map(); // userId -> Map<trailerId, expiresAt>

function now() { return Date.now(); }

function get(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (entry.expiresAt && entry.expiresAt < now()) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

function set(key, value, ttlMs) {
  store.set(key, { value, expiresAt: ttlMs ? now() + ttlMs : 0 });
}

function del(key) { store.delete(key); }

function addSeen(userId, trailerIds, ttlMs = 24 * 60 * 60 * 1000) {
  let bucket = seenStore.get(userId);
  if (!bucket) {
    bucket = new Map();
    seenStore.set(userId, bucket);
  }
  const expiresAt = now() + ttlMs;
  for (const id of trailerIds) bucket.set(id, expiresAt);
}

function getSeen(userId) {
  const bucket = seenStore.get(userId);
  if (!bucket) return new Set();
  const t = now();
  const out = new Set();
  for (const [id, exp] of bucket.entries()) {
    if (exp < t) bucket.delete(id);
    else out.add(id);
  }
  return out;
}

function clear() {
  store.clear();
  seenStore.clear();
}

module.exports = { get, set, del, addSeen, getSeen, clear };
