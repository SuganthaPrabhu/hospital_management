# Presentation Slides Outline – Hospital Queue Management

## Slide 1: Title
- **Aggregated System for Hospital Queue Management**
- Subtitle: Smart queue, real-time status, and crowd monitoring

## Slide 2: Problem Statement
- Long, opaque waiting times in OPD
- No visibility of queue position or estimated wait
- Staff manually managing tokens and status
- No hospital-wide crowd or peak-hour insight

## Slide 3: Solution Overview
- Single web app for patients and staff
- Patients: register, book slots, see live queue and crowd
- Staff: manage doctors, schedules, daily queue, update status
- Real-time updates via WebSockets (Socket.io)

## Slide 4: Tech Stack
- **Frontend:** React, TypeScript, Tailwind, Axios, React Query, Socket.io client
- **Backend:** Node.js, Express, TypeScript
- **Database:** Supabase (PostgreSQL)
- **Auth:** JWT, role-based (Patient / Admin)
- **Real-time:** Socket.io

## Slide 5: System Architecture (Diagram)
- Browser → React app
- React → REST API (Express) + WebSocket (Socket.io)
- Express → Supabase (PostgreSQL + Auth)
- Reference: README / plan flowchart

## Slide 6: ER Diagram
- Entities: patients, doctors, hospitals, doctor_schedules, appointments, queue_snapshots
- Relationships: patients–appointments, doctors–appointments, doctors–schedules, hospitals–doctors/appointments
- Reference: plan ER diagram (mermaid)

## Slide 7: User Flows
- **Patient:** Register → Login → Book (hospital, doctor, date, slot) → View queue / crowd
- **Admin:** Login → Dashboard / Doctors / Schedules / Queue (update status) → Live queue and crowd updates

## Slide 8: Core Algorithms
- **FIFO queue:** Sort by priority (emergency first), then queue number
- **Waiting time:** patientsAhead × avgConsultationMinutes
- **Crowd level:** Low (&lt;20), Medium (20–49), High (50+)
- **Double booking:** Unique (doctor_id, date, time_slot) + capacity check

## Slide 9: Real-Time Flow
- Staff updates appointment status → Backend updates DB → Recomputes queue and crowd → Emits Socket.io events → Subscribed clients (queue screen, crowd meter) update

## Slide 10: Security
- JWT for API and Socket.io
- Role-based routes (admin-only)
- Rate limiting on auth
- Input validation (Zod), HTTPS in production

## Slide 11: Screenshots / Demo
- Login and role-based home
- Booking wizard (hospital → doctor → slot)
- Queue status and token screen
- Crowd meter
- Admin dashboard and queue management

## Slide 12: Deployment
- Backend: Render / Railway (Node, env vars for Supabase)
- Frontend: Vercel / Netlify (VITE_API_URL)
- Supabase: schema + optional seed data

## Slide 13: Deliverables
- Full frontend and backend code
- DB schema and sample data
- ER diagram and flowcharts (in plan/README)
- Deployment guide, Postman collection, README

## Slide 14: Q&A
- Open for questions
