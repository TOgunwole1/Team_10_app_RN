#!/bin/sh
# Apply any pending database migrations, then start the API.
# Set SKIP_MIGRATIONS=true to start without migrating.
set -e

if [ "${SKIP_MIGRATIONS}" != "true" ] && [ "${DB_DRIVER:-postgres}" = "postgres" ]; then
  echo "[entrypoint] running database migrations"
  npx --no-install sequelize-cli db:migrate
fi

exec "$@"
