# IGM backend API image.
# Build:  docker build -t igm-backend .
# Run:    see docker-compose.yml (runs migrations, then starts the API).

# ---- deps: install production node_modules (native modules compiled here) ----
FROM node:22-bookworm-slim AS deps
WORKDIR /app
# Toolchain only in this stage, in case argon2/bcrypt/sqlite3 have no prebuilt binary.
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 make g++ \
 && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund \
 # sequelize-cli is a devDependency but is needed to run migrations at startup
 && npm install --no-save --no-audit --no-fund sequelize-cli@6.6.2 \
 && npm cache clean --force

# ---- runtime ----
FROM node:22-bookworm-slim
ENV NODE_ENV=production \
    PORT=5001
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN chmod +x docker-entrypoint.sh \
 && mkdir -p uploads/images uploads/videos \
 && chown -R node:node uploads
USER node
EXPOSE 5001
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||5001)+'/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "server.js"]
