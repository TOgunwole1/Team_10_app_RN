# IGM Backend Foundation (Node.js)

This is the backend foundation for the Indie Game Marketplace app.

## Stack

- Node.js 22+
- Express
- Zod for request validation
- Helmet + CORS + Morgan for baseline API safety/observability
- JWT middleware placeholder for protected endpoints

## Quick Start

1. Copy `.env.example` to `.env`
2. Install dependencies
   - `npm install`
3. Start in dev mode
   - `npm run dev`

Server URL: `http://localhost:4000`
Health endpoint: `GET /health`
API base endpoint: `GET /api/v1`

## Folder Layout

- `src/config`: env and app configuration
- `src/controllers`: route handlers
- `src/middlewares`: auth + error handling
- `src/routes`: API route composition
- `src/utils`: reusable helpers

## Included Foundation Endpoints

- `GET /health`
- `GET /api/v1`
- `POST /api/v1/auth/login` (stub)
- `POST /api/v1/auth/register` (stub)
- `GET /api/v1/users/me` (JWT protected stub)

## Next Steps

- Add database layer (Prisma/Knex/TypeORM)
- Implement full auth flows from `BACKEND_REQUIREMENTS.txt`
- Add request schemas for each endpoint and central validation middleware
- Add structured logging + test suite + rate limiting
