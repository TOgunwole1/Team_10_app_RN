// Storage driver factory. Reads STORAGE_DRIVER=local|s3 and returns the
// matching driver object. Defaults to 'local' so devs without AWS creds
// keep the existing multer-to-disk flow.

const local = require('./local');

let _driver;

function getStorage() {
  if (_driver) return _driver;
  const which = (process.env.STORAGE_DRIVER || 'local').toLowerCase();
  if (which === 's3') {
    // lazy require so tests without the aws sdk still work
    _driver = require('./s3');
  } else {
    _driver = local;
  }
  return _driver;
}

// Allow tests to reset the cached driver after mutating env vars.
function _resetForTests() {
  _driver = undefined;
}

module.exports = { getStorage, _resetForTests };
