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
- `tests/api.test.js` – full integration suite (auth, permissions, article lifecycle, search/filter/pagination, likes/bookmarks/comments, admin, uploads). It starts `mongodb-memory-server` automatically, or set `TEST_MONGODB_URI` to use an existing MongoDB instance. In a network-restricted environment where the MongoDB binary cannot be downloaded, point `TEST_MONGODB_URI` at a local/Atlas database.

## Deployment (Render + MongoDB Atlas)
1. Create a free Atlas cluster, a database user, and allow network access (`0.0.0.0/0` for Render's free tier). Copy the connection string.
2. On Render choose **New → Blueprint** and select this repository (`render.yaml` is included), or create a Web Service manually (build `npm ci`, start `npm start`).
3. Set `MONGODB_URI` and `CLIENT_ORIGIN` (your Netlify URL); `JWT_SECRET` is generated automatically.
4. After the first deploy run the seed once from the Render shell (or locally with the production URI): `ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run seed`.
5. Verify `GET https://<service>.onrender.com/api/health` returns `"database":"connected"`.

> Free Render services sleep after inactivity; the first request may take ~30 s.
