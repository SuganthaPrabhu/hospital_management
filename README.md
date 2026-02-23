# Aggregated System for Hospital Queue Management

A full-stack web application for smart hospital queue management: patients can register, book appointments, check doctor availability, view real-time queue status and hospital crowd; admins can manage doctors, schedules, daily appointments, live queue, and view analytics.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Axios, React Query, Socket.io client
- **Backend:** Node.js, Express, TypeScript, Supabase (PostgreSQL), JWT, Socket.io
- **Database:** Supabase (PostgreSQL)
- **Real-time:** Socket.io

## Project Structure

```
Hospital management/
├── backend/           # Express API + Socket.io
│   ├── db/            # schema.sql, sample-data.sql
│   └── src/
│       ├── config/    # env, supabase client
│       ├── middleware # auth, errorHandler
│       ├── routes/    # auth, doctors, appointments, queue, dashboard, hospitals
│       ├── app.ts
│       ├── server.ts
│       └── socket.ts
├── frontend/          # React app
│   └── src/
│       ├── api/       # API client and module wrappers
│       ├── components # Layout, RequireAuth
│       ├── features/  # auth, appointments, queue, crowd, dashboard, doctors, admin
│       ├── hooks/     # useAuth, useSocket
│       └── types/
└── docs/              # deployment guide, Postman collection, presentation outline
```

## Features

- **Authentication:** Patient registration/login, admin login, JWT, role-based access
- **Doctors:** Add/update doctors, set availability (weekday, time range, max patients/hour)
- **Appointments:** Book by hospital → doctor → date/slot, queue number, prevent double booking
- **Queue:** Current/next token, total waiting, estimated wait time; real-time updates via Socket.io
- **Crowd:** Per-hospital and per-department counts, Low/Medium/High level
- **Dashboard:** Today’s patients, completed consultations, average wait, peak hours chart

## Quick Start

### Prerequisites

- Node.js 18+
- Supabase project (URL + service role key)

### 1. Database

1. Create a project at [supabase.com](https://supabase.com).
2. In SQL Editor, run the contents of `backend/db/schema.sql`.
3. Optionally run `backend/db/sample-data.sql` for seed data.

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: SUPABASE_URL, SUPABASE_SERVICE_KEY, JWT_SECRET
npm install
npm run dev
```

API runs at `http://localhost:4000`.

### 3. Frontend

```bash
cd frontend
npm install
# Optional: create .env with VITE_API_URL=http://localhost:4000
npm run dev
```

App runs at `http://localhost:5173`.

### 4. First admin user

Use Supabase Dashboard → Authentication to create a user, then in SQL Editor insert a row into `patients` with that user’s `id`, and `role = 'admin'`.

## API Overview

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST   | /auth/register | - | Patient signup |
| POST   | /auth/login | - | Patient login |
| POST   | /auth/admin/login | - | Admin login |
| GET    | /hospitals | JWT | List hospitals |
| GET    | /doctors | JWT | List doctors (optional filters) |
| POST   | /doctors | Admin | Create doctor |
| PUT    | /doctors/:id | Admin | Update doctor |
| GET    | /doctors/:id/schedules | JWT | Get doctor schedules |
| POST   | /doctors/:id/schedules | Admin | Set doctor schedules |
| POST   | /appointments | JWT | Create appointment |
| GET    | /appointments/my | JWT | My appointments |
| GET    | /appointments/doctor/:id/today | Admin | Today’s appointments for doctor |
| PATCH  | /appointments/:id/status | Admin | Update status (waiting / in_consultation / completed / cancelled) |
| GET    | /queue/doctor/:id | JWT | Queue status (optional ?date=) |
| GET    | /queue/hospital/:id | JWT | Crowd status |
| GET    | /dashboard/summary | Admin | Dashboard KPIs |
| GET    | /dashboard/graphs | Admin | Chart data (snapshots) |

## Real-time (Socket.io)

- Connect with JWT in `auth.token`.
- Emit `join_doctor_room` with `doctorId` to receive `queue_update`.
- Emit `join_hospital_room` with `hospitalId` to receive `crowd_update`.

## Documentation

- [Deployment guide](docs/deployment-guide.md) – env vars, Supabase, Render/Vercel/Railway
- [Postman collection](docs/postman_collection.json) – API examples
- [Presentation outline](docs/presentation-slides.md) – system design slides

## License

MIT
