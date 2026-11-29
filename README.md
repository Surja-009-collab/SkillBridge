# SkillBridge — Setup

This zip excludes `node_modules`, `.git`, build caches, and your real `.env`
(it only contains `.env.example` — never commit real secrets to a zip/repo).

## 1. Backend

```
cd backend
npm install
cp server/.env.example server/.env
# then edit server/.env and fill in:
#   MONGO_URI (or MONGODB_URI) — your MongoDB connection string
#   JWT_SECRET               — any long random string
#   GEMINI_API_KEY            — your Google Gemini API key
npm run dev   # or: npm start
```

Backend runs on http://localhost:5000 by default.

## 2. Frontend

```
cd frontend
npm install
npm run dev
```

Frontend runs on Vite's dev server (default http://localhost:5173) and proxies
`/api` requests to the backend.

## 3. Create a development admin (optional)

Normal signup always creates a `user`; there is no public admin role selector.
For local development, run this controlled bootstrap command from `backend`:

```bash
npm run create-admin
```

It is disabled when `NODE_ENV=production`, prompts for the name, email, and
password, hashes the password with bcrypt, and marks the account verified.
Log out and back in at `/admin/login`; the backend still enforces
`authorize('admin')` on every admin API and dashboard route.

You can then visit `/dashboard/admin/users`. To test authorization, sign in
with a normal user and request `/api/v1/admin/users`; it must return `403`.

## 4. Production build

```
cd frontend
npm run build
```

I was not able to run this build myself in the environment I edited this
project in (no network access to install packages), so please run it and
fix-forward with me if anything surfaces — paste the error and I'll patch it.
