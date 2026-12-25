# Ink & Ember – Blog API

REST API for the **Ink & Ember** blog platform (frontend: `blog-project-starter-frontend`).
Built with **Node.js, Express 4 and MongoDB (Mongoose)**.

## Features
- Registration / login with **bcrypt-hashed passwords** and **JWT** bearer tokens
- Role-based access control (`user`, `admin`); public sign-ups can never self-assign admin
- Articles: CRUD, draft/published workflow, categories, tags, search, filtering, sorting, pagination, view counts, reading time
- Ownership checks – only the author (or an admin) can edit/delete an article
- Likes, bookmarks and comments (authors/admins can delete)
- Image uploads (JPEG/PNG/GIF/WebP, ≤3 MB, magic-byte verified) stored in MongoDB and served with long-lived caching
- Admin API: statistics, user management (role / disable / delete), article moderation (feature, unpublish, delete), comment moderation, contact inbox
- Security: Helmet, strict CORS allow-list, rate limiting, HTML sanitising of article content (`sanitize-html`), NoSQL-operator-safe query handling, request size limits, generic error messages in production

## Project structure
```
index.js                 entry point (requires src/server)
src/
  app.js                 express app: middleware, routes
  server.js              DB connection + listen + graceful shutdown
  seed.js                categories, admin account, optional demo content
  config/env.js          environment loading/validation
  models/index.js        User, Category, Article, Comment, Message, Image
  middleware/index.js    auth, optionalAuth, requireAdmin, validId, errorHandler
  routes/                auth, articles, categories, comments, uploads, authors, contact, admin
  utils/                 http helpers, validation, content sanitising
tests/                   unit (no DB) and integration (needs MongoDB) suites
```

## Getting started
```bash
npm install
cp .env.example .env        # then edit values
npm run seed                # categories + admin (uses ADMIN_EMAIL / ADMIN_PASSWORD from .env)
npm run seed:demo           # optional: demo author + sample articles
npm run dev                 # http://localhost:5000
```
Requires Node 18+ and a MongoDB instance (local, or a free MongoDB Atlas cluster).

### Environment variables
| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string (Atlas `mongodb+srv://…` or local) |
| `JWT_SECRET` | Long random string used to sign tokens (**required in production**) |
| `JWT_EXPIRES_IN` | Token lifetime, default `7d` |
| `CLIENT_ORIGIN` | Comma-separated allowed frontend origins for CORS, e.g. `https://my-site.netlify.app` |
| `PORT` | Port, default `5000` (set automatically by most hosts) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used **only** by `npm run seed` to create the first admin |

## API overview
All routes are prefixed with `/api`. Errors are JSON: `{ "message": "...", "errors": { "field": "..." } }`.

| Area | Endpoints |
|---|---|
| Health | `GET /health` |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PATCH /auth/me`, `PATCH /auth/password` |
| Articles (public) | `GET /articles?q&category&tag&author&sort&page&limit`, `GET /articles/featured`, `GET /articles/:slug`, `GET /articles/:slug/related` |
| Articles (auth) | `POST /articles`, `PUT /articles/:id`, `DELETE /articles/:id`, `GET /articles/mine`, `GET /articles/bookmarks`, `GET /articles/id/:id`, `POST /articles/:id/like`, `POST /articles/:id/bookmark` |
| Comments | `GET/POST /articles/:slug/comments`, `DELETE /comments/:id` |
| Categories | `GET /categories`; admin: `POST`, `PUT /:id`, `DELETE /:id` |
| Uploads | `POST /uploads` (multipart field `image`), `GET /uploads/:id` |
| Authors | `GET /authors/:id` |
| Contact | `POST /contact` |
| Admin (admin only) | `GET /admin/stats`, `GET/PATCH/DELETE /admin/users[/:id]`, `GET /admin/articles`, `PATCH /admin/articles/:id`, `GET /admin/comments`, `GET/PATCH/DELETE /admin/messages[/:id]` |

Send the token as `Authorization: Bearer <token>`.

## Testing
```bash
npm test
```
- `tests/unit.test.js` – sanitising, helpers, auth guards, validation, CORS (no database needed).
- `tests/api.test.js` – full integration suite (auth, permissions, article lifecycle, search/filter/pagination, likes/bookmarks/comments, admin, uploads). It starts `mongodb-memory-server` automatically, or set `TEST_MONGODB_URI` to an existing database (its name **must contain "test"** – the suite refuses to run against anything else because it clears all collections).
- `scripts/ci-run-tests.js` – runs the suite, then (if `LIVE_API_URL` is set) `scripts/live-smoke.js`, an end-to-end check of a **deployed** API/site that registers throw-away users, exercises the article lifecycle and admin API, and cleans up after itself.

**Latest results (Dec 2026):** 28/28 Jest tests passing against MongoDB Atlas (13 unit + 15 database integration), and 38/38 live smoke checks passing against the deployed API and frontend. `npm audit --omit=dev` reports 0 vulnerabilities.

## Live deployment
| | URL |
|---|---|
| API | https://ink-ember-api.onrender.com (`/api/health`) |
| Frontend | https://ink-ember-web.onrender.com |

Hosted on Render (Singapore, free plan) with MongoDB Atlas. Free services sleep after inactivity; the first request can take ~30 s.

## Deployment (Render + MongoDB Atlas)
1. Create (or reuse) an Atlas cluster, add a database user restricted to this app's database, and add Render's outbound IP ranges (shown under *Connect → Outbound* on the service) to the Atlas network access list.
2. On Render create a **Web Service** from this repository: build `npm ci`, start `npm start`, health check `/api/health` (or use the included `render.yaml` Blueprint).
3. Set environment variables: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET` (long random string), `CLIENT_ORIGIN` (the frontend URL).
4. To bootstrap the first admin and categories set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SEED_ON_START=1` (and `SEED_DEMO=1` for sample articles). The seed is idempotent and never overwrites existing accounts. Remove `SEED_ON_START` afterwards if you prefer.
5. Verify `GET /api/health` returns `"database":"connected"`.

Set `LOG_EGRESS_IP=1` once to print the instance's public IP in the logs (useful for Atlas allow-listing).

> Render does not auto-deploy from GitHub unless its GitHub app has access to the repository; otherwise trigger deploys manually after pushing.
