-- Supabase / PostgreSQL schema for Hospital Queue Management

create table if not exists hospitals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text,
  created_at timestamptz default now()
);

create table if not exists patients (
  id uuid primary key,
  name text not null,
  email text not null unique,
  phone text not null,
  role text not null check (role in ('patient', 'admin')),
  created_at timestamptz default now()
);

create table if not exists doctors (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid references hospitals(id) on delete set null,
  name text not null,
  specialization text not null,
  department text not null,
  avg_consultation_minutes integer not null default 15,
  created_at timestamptz default now()
);

create table if not exists doctor_schedules (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references doctors(id) on delete cascade,
  weekday integer not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  max_patients_per_hour integer not null check (max_patients_per_hour > 0)
);

create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references patients(id) on delete cascade,
  doctor_id uuid not null references doctors(id) on delete cascade,
  hospital_id uuid not null references hospitals(id) on delete cascade,
  date date not null,
  time_slot text not null,
  queue_number integer not null,
  status text not null check (status in ('waiting','in_consultation','completed','cancelled')),
  priority text not null default 'normal' check (priority in ('normal','emergency')),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  completed_at timestamptz
);

create unique index if not exists ux_appointments_doctor_slot
  on appointments(doctor_id, date, time_slot)
  where status <> 'cancelled';

create table if not exists queue_snapshots (
  id uuid primary key default gen_random_uuid(),
  timestamp timestamptz not null default now(),
  hospital_id uuid references hospitals(id) on delete cascade,
  department text,
  total_inside integer not null,
  total_waiting integer not null,
  avg_wait_minutes numeric
);

