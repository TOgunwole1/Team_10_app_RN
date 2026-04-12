# Node.js Backend Setup Guide

This guide walks you step-by-step through building a complete backend for a game trailers web application, using Node.js, Express, PostgreSQL, JWT authentication, file uploads (profile pictures), AWS S3/local storage, and automated testing.

---

## 0. Features & Components To Build

- **User Authentication**
  - User registration (with hashed password)
  - User login (returns JWT)
  - JWT verification middleware

- **User Profiles**
  - User model/schema
  - Profile picture upload (using Multer and S3/local storage)
  - Endpoint for updating/changing profile picture

- **Game Trailers**
  - GameTrailer model/schema
  - Endpoints to create, retrieve, and list trailers (CRUD)
  - Store metadata: title, video URL, thumbnail, description, genre

- **"For You" Feed**
  - Endpoint to return a paginated, trending, or personalized feed of game trailers

- **Database Integration**
  - Configure PostgreSQL with ORM (Sequelize/Knex)
  - Models and migrations for all data

- **File Upload Handling**
  - Configure Multer middleware for file handling
  - Support both AWS S3 and local storage

- **Environment Management**
  - Use dotenv and `.env` files for config/secrets

- **Automated Testing**
  - Jest and Supertest setup
  - Example and boilerplate tests for authentication and trailers

- **API Routing & Controllers**
  - Route files for modular endpoint organization
  - Controllers for business logic

- **General Middleware**
  - CORS configuration
  - Input validation (optional: express-validator)
  - Centralized error handler

---

## 1. High-Level Project Overview

...
