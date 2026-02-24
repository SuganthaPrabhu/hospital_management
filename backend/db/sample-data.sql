-- Sample data for development and demos

insert into hospitals (id, name, location)
values
  ('11111111-1111-1111-1111-111111111111', 'City General Hospital', 'Downtown'),
  ('22222222-2222-2222-2222-222222222222', 'Metro Care Clinic', 'Uptown'),
  ('33333333-1111-1111-1111-111111111111', 'Lakeside Heart Institute', 'Riverside'),
  ('44444444-1111-1111-1111-111111111111', 'Sunrise Children Hospital', 'East End')
on conflict (id) do nothing;

-- Example doctors
insert into doctors (id, hospital_id, name, specialization, department, avg_consultation_minutes)
values
  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Dr. Alice Kumar', 'Cardiology', 'Cardiology', 20),
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Dr. Bob Singh', 'Orthopedics', 'Orthopedics', 15),
  ('55555555-5555-5555-5555-555555555555', '22222222-2222-2222-2222-222222222222', 'Dr. Meera Das', 'Dermatology', 'Dermatology', 12),
  ('66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-222222222222', 'Dr. Rahul Menon', 'General Medicine', 'General Medicine', 10),
  ('77777777-7777-7777-7777-777777777777', '33333333-1111-1111-1111-111111111111', 'Dr. Kavya Iyer', 'Interventional Cardiology', 'Cardiology', 25),
  ('88888888-8888-8888-8888-888888888888', '44444444-1111-1111-1111-111111111111', 'Dr. Tahir Ali', 'Pediatrics', 'Pediatrics', 15)
on conflict (id) do nothing;

-- Example schedules (Monday & Tuesday)
insert into doctor_schedules (doctor_id, weekday, start_time, end_time, max_patients_per_hour)
values
  -- City General Hospital
  ('33333333-3333-3333-3333-333333333333', 1, '09:00', '13:00', 4),
  ('33333333-3333-3333-3333-333333333333', 2, '10:00', '14:00', 4),
  ('44444444-4444-4444-4444-444444444444', 1, '10:00', '14:00', 5),
  ('44444444-4444-4444-4444-444444444444', 3, '09:30', '12:30', 4),
  -- Metro Care Clinic
  ('55555555-5555-5555-5555-555555555555', 1, '11:00', '15:00', 6),
  ('66666666-6666-6666-6666-666666666666', 2, '09:00', '12:00', 5),
  -- Lakeside Heart Institute
  ('77777777-7777-7777-7777-777777777777', 1, '08:30', '12:30', 3),
  -- Sunrise Children Hospital
  ('88888888-8888-8888-8888-888888888888', 1, '09:30', '13:30', 5)
on conflict do nothing;

