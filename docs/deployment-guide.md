# Deployment Guide – Hospital Queue Management

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → API**: copy **Project URL** and **service_role** key (keep secret).
3. In **SQL Editor**, run:
   - Contents of `backend/db/schema.sql`
   - Optionally `backend/db/sample-data.sql`
4. In **Authentication → Providers**, enable Email (and disable if you don’t need) other providers.

## 2. Environment variables

### Backend (.env)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default 4000) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_KEY` | Supabase service_role key |
| `JWT_SECRET` | Secret for signing JWTs (use a long random string) |
| `FRONTEND_ORIGIN` | Allowed CORS origin (e.g. https://your-app.vercel.app) |

### Frontend (.env or build env)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (e.g. https://your-api.onrender.com) |

Socket.io will use the same origin as `VITE_API_URL`.

## 3. Local run

**Backend**

```bash
cd backend
npm install
cp .env.example .env   # edit with your values
npm run dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

## 4. Deploy backend (Render / Railway)

### Render

1. New → Web Service.
2. Connect repo, root directory: `backend` (or leave blank if repo root is backend).
3. Build: `npm install && npm run build`.
4. Start: `npm start`.
5. Add environment variables (SUPABASE_URL, SUPABASE_SERVICE_KEY, JWT_SECRET, FRONTEND_ORIGIN).
6. Deploy. Note the URL (e.g. `https://hospital-queue-api.onrender.com`).

### Railway

1. New Project → Deploy from repo.
2. Set root to `backend`.
3. Add env vars as above.
4. Build: `npm install && npm run build`, start: `npm start`.

## 5. Deploy frontend (Vercel / Netlify)

### Vercel

1. Import repo, root: `frontend`.
2. Build: `npm run build`, output: `dist`.
3. Add env: `VITE_API_URL=https://your-backend-url`.
4. Deploy.

### Netlify

1. New site from Git, base directory: `frontend`.
2. Build command: `npm run build`, publish directory: `dist`.
3. Add env `VITE_API_URL` in Site settings → Environment variables.

## 6. Post-deploy

- Set backend `FRONTEND_ORIGIN` to your frontend URL (e.g. https://your-app.vercel.app).
- Use HTTPS in production; hosting platforms provide it.
- Create at least one admin user in Supabase (Auth user + `patients` row with `role = 'admin'`).

## 7. Docker (optional)

**backend/Dockerfile**

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 4000
CMD ["node", "dist/server.js"]
```

Build locally: `npm run build` then `docker build -t hospital-api ./backend`. Run with env vars passed in.
