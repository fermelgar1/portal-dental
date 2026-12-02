-- Seed local: SOLO datos ficticios (nombres, fechas y montos inventados para desarrollo).
-- Usuarios (contraseña: password123):
--   doctor@example.com   → rol doctor
--   paciente@example.com → rol paciente, ligado a "Paciente Demo Uno"
-- "Paciente Demo Dos" (paciente2@example.com) no tiene cuenta: el doctor lo invita desde la app.
-- Acceso en la app: código OTP por correo (ver Mailpit en http://127.0.0.1:54324).

-- ---------------------------------------------------------------------------
-- Usuarios de auth (el trigger on_auth_user_created crea sus profiles)
-- ---------------------------------------------------------------------------
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000d1',
   'authenticated', 'authenticated', 'doctor@example.com',
   extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Dra. Demo"}', now(), now(),
   '', '', '', ''),
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000a1',
   'authenticated', 'authenticated', 'paciente@example.com',
   extensions.crypt('password123', extensions.gen_salt('bf')), now(),
   '{"provider":"email","providers":["email"]}', '{"full_name":"Paciente Demo Uno"}', now(), now(),
   '', '', '', '');

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
       jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users u
where u.id in ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1');

update public.profiles set role = 'doctor' where id = '00000000-0000-0000-0000-0000000000d1';

-- ---------------------------------------------------------------------------
-- Pacientes (el segundo no tiene cuenta)
-- ---------------------------------------------------------------------------
insert into public.patients (id, profile_id, full_name, birth_date, phone, email) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000a1',
   'Paciente Demo Uno', '1990-01-01', '+52 000 000 0001', 'paciente@example.com'),
  ('10000000-0000-0000-0000-000000000002', null,
   'Paciente Demo Dos', '2015-06-15', '+52 000 000 0002', 'paciente2@example.com');

-- ---------------------------------------------------------------------------
-- Odontograma
-- ---------------------------------------------------------------------------
insert into public.teeth_conditions (patient_id, tooth, surface, condition, recorded_by) values
  ('10000000-0000-0000-0000-000000000001', 16, 'O', 'caries',   '00000000-0000-0000-0000-0000000000d1'),
  ('10000000-0000-0000-0000-000000000001', 26, 'M', 'filling',  '00000000-0000-0000-0000-0000000000d1'),
  ('10000000-0000-0000-0000-000000000001', 36, null, 'missing', '00000000-0000-0000-0000-0000000000d1'),
  ('10000000-0000-0000-0000-000000000002', 85, 'O', 'caries',   '00000000-0000-0000-0000-0000000000d1');

-- ---------------------------------------------------------------------------
-- Tratamientos
-- ---------------------------------------------------------------------------
insert into public.treatments (id, patient_id, tooth, surfaces, procedure, status, planned_date, started_at, completed_at, doctor_id) values
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
   16, '{O}', 'Resina (demo)', 'planned', current_date + 7, null, null, '00000000-0000-0000-0000-0000000000d1'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001',
   null, '{}', 'Limpieza (demo)', 'done', current_date - 30, now() - interval '30 days', now() - interval '30 days',
   '00000000-0000-0000-0000-0000000000d1'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002',
   85, '{O}', 'Resina (demo)', 'in_progress', current_date, now(), null, '00000000-0000-0000-0000-0000000000d1');

-- ---------------------------------------------------------------------------
-- Presupuestos (montos ficticios)
-- ---------------------------------------------------------------------------
insert into public.quotes (id, patient_id, status, valid_until, created_by) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001',
   'pending', current_date + 30, '00000000-0000-0000-0000-0000000000d1');

insert into public.quote_items (quote_id, treatment_id, position, description, tooth, quantity, unit_price) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 1, 'Resina (demo)', 16, 1, 100.00),
  ('30000000-0000-0000-0000-000000000001', null, 2, 'Concepto demo', null, 2, 50.00);

update public.quotes set discount = 10.00 where id = '30000000-0000-0000-0000-000000000001';

-- ---------------------------------------------------------------------------
-- Citas
-- ---------------------------------------------------------------------------
insert into public.appointments (patient_id, doctor_id, starts_at, ends_at, status, reason) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000d1',
   date_trunc('hour', now()) + interval '7 days', date_trunc('hour', now()) + interval '7 days 1 hour',
   'scheduled', 'Revisión (demo)'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000d1',
   date_trunc('hour', now()) - interval '3 days', date_trunc('hour', now()) - interval '3 days' + interval '45 minutes',
   'completed', 'Valoración (demo)');
