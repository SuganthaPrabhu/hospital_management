-- Sample data for development and demos

insert into hospitals (id, name, location)
values
  ('11111111-1111-1111-1111-111111111111', 'City General Hospital', 'Downtown'),
  ('22222222-2222-2222-2222-222222222222', 'Metro Care Clinic', 'Uptown')
on conflict (id) do nothing;

-- Example doctors
insert into doctors (id, hospital_id, name, specialization, department, avg_consultation_minutes)
values
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Dr. Alice Kumar', 'Cardiology', 'Cardiology', 20),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Dr. Bob Singh', 'Orthopedics', 'Orthopedics', 15)
on conflict (id) do nothing;

-- Example schedules
insert into doctor_schedules (doctor_id, weekday, start_time, end_time, max_patients_per_hour)
values
  ('33333333-3333-3333-3333-333333333333', 1, '09:00', '13:00', 4),
  ('44444444-4444-4444-4444-444444444444', 1, '10:00', '14:00', 5);

