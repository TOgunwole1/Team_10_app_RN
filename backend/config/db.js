const path = require("path");
const { Sequelize } = require("sequelize");
require("dotenv").config();

// DB_DRIVER is the canonical flag going forward.
//   'sqlite'        - file-backed SQLite (dev default)
//   'sqlite-memory' - in-memory SQLite (tests)
//   'postgres'      - Postgres via pg (staging / prod)
//
// Legacy compat: if DB_DIALECT is set (the old flag still used by tests),
// translate it. DB_STORAGE=':memory:' means in-memory sqlite.
function resolveDriver() {
  if (process.env.DB_DRIVER) return process.env.DB_DRIVER;
  const legacy = process.env.DB_DIALECT;
  if (legacy === "sqlite") {
    return process.env.DB_STORAGE === ":memory:" ? "sqlite-memory" : "sqlite";
  }
  if (legacy === "postgres") return "postgres";
  // Default: SQLite for dev, Postgres for staging/prod.
  const env = process.env.NODE_ENV;
  if (env === "production" || env === "staging") return "postgres";
  return "sqlite";
}

const driver = resolveDriver();
const isDev = process.env.NODE_ENV === "development";
const logging = isDev ? console.log : false;

let sequelize;

if (driver === "sqlite-memory") {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: ":memory:",
    logging,
  });
} else if (driver === "sqlite") {
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage:
      process.env.DB_STORAGE || path.join(__dirname, "..", "igm_dev.sqlite"),
    logging,
  });
} else if (driver === "postgres") {
  const commonOpts = {
    dialect: "postgres",
    dialectModule: require("pg"),
    logging,
    pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
  };
  if (process.env.DATABASE_URL) {
    sequelize = new Sequelize(process.env.DATABASE_URL, {
      ...commonOpts,
      dialectOptions:
        process.env.PGSSL === "true"
          ? { ssl: { require: true, rejectUnauthorized: false } }
          : {},
    });
  } else {
    sequelize = new Sequelize(
      process.env.PGDATABASE || process.env.DB_NAME,
      process.env.PGUSER || process.env.DB_USER,
      process.env.PGPASSWORD || process.env.DB_PASSWORD,
      {
        host: process.env.PGHOST || process.env.DB_HOST || "localhost",
        port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
        ...commonOpts,
      },
    );
  }
} else {
  throw new Error(`Unknown DB_DRIVER: ${driver}`);
}

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log(`Database connection established (driver=${driver})`);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Unable to connect to the database:", error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB, driver };
