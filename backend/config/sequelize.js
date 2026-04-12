// sequelize-cli config. Mirrors config/db.js driver resolution so that
// `npm run migrate` uses the same connection as the running app.
require('dotenv').config();
const path = require('path');

function pgFromEnv() {
  if (process.env.DATABASE_URL) {
    return {
      url: process.env.DATABASE_URL,
      dialect: 'postgres',
      dialectOptions:
        process.env.PGSSL === 'true'
          ? { ssl: { require: true, rejectUnauthorized: false } }
          : {},
    };
  }
  return {
    username: process.env.PGUSER || process.env.DB_USER || 'postgres',
    password: process.env.PGPASSWORD || process.env.DB_PASSWORD || 'postgres',
    database: process.env.PGDATABASE || process.env.DB_NAME || 'igm_dev',
    host: process.env.PGHOST || process.env.DB_HOST || 'localhost',
    port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
    dialect: 'postgres',
  };
}

function sqliteFromEnv() {
  return {
    dialect: 'sqlite',
    storage:
      process.env.DB_STORAGE ||
      path.resolve(__dirname, '..', 'igm_dev.sqlite'),
  };
}

function resolve() {
  const driver =
    process.env.DB_DRIVER ||
    (process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'staging'
      ? 'postgres'
      : 'sqlite');
  if (driver === 'postgres') return pgFromEnv();
  if (driver === 'sqlite-memory') {
    return { dialect: 'sqlite', storage: ':memory:' };
  }
  return sqliteFromEnv();
}

const config = resolve();

module.exports = {
  development: config,
  test: config,
  staging: config,
  production: config,
};
