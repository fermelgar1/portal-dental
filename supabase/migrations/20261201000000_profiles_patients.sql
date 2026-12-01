-- #2 Esquema base: perfiles (rol), pacientes y helpers de RLS.
-- Datos de salud (LFPDPPP): toda tabla con RLS; paciente solo lee lo suyo, doctor por rol.

-- Esquema no expuesto por la API para funciones SECURITY DEFINER.
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create type public.user_role as enum ('patient', 'doctor');
create type public.tooth_surface as enum ('M', 'D', 'O', 'V', 'L');
create type public.treatment_status as enum ('planned', 'in_progress', 'done');

-- FDI (ISO 3950): permanentes 11–48 (cuadrantes 1–4, posiciones 1–8),
-- temporales 51–85 (cuadrantes 5–8, posiciones 1–5).
create function public.is_valid_fdi(n smallint)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (n / 10 between 1 and 4 and n % 10 between 1 and 8)
      or (n / 10 between 5 and 8 and n % 10 between 1 and 5);
$$;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles: 1:1 con auth.users
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.user_role not null default 'patient',
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();

-- Todo usuario nuevo nace como paciente; el rol doctor se asigna desde SQL/dashboard.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------------
-- patients: expediente; profile_id es opcional (paciente aún sin cuenta).
-- ---------------------------------------------------------------------------
create table public.patients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles (id) on delete set null,
  full_name text not null,
  birth_date date,
  phone text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger patients_updated_at before update on public.patients
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helpers de RLS (SECURITY DEFINER para evitar recursión y subconsultas con RLS).
-- ---------------------------------------------------------------------------
create function private.is_doctor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'doctor'
  );
$$;

create function private.is_own_patient(p_patient_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.patients
    where id = p_patient_id and profile_id = (select auth.uid())
  );
$$;

revoke all on function private.is_doctor() from public, anon;
revoke all on function private.is_own_patient(uuid) from public, anon;
grant execute on function private.is_doctor() to authenticated;
grant execute on function private.is_own_patient(uuid) to authenticated;
revoke all on function private.handle_new_user() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.patients enable row level security;

-- anon no toca nada de este esquema.
revoke all on public.profiles, public.patients from anon;

create policy "profiles: leer propio o doctor" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_doctor()));

-- Solo el nombre es editable por el propio usuario; el rol no (grant por columna).
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated;

create policy "profiles: editar propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "patients: leer propio" on public.patients
  for select to authenticated
  using (profile_id = (select auth.uid()));

create policy "patients: doctor todo" on public.patients
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));
