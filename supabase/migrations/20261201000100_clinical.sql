-- #2 Datos clínicos: odontograma (condiciones por diente/cara) y tratamientos.

create type public.tooth_condition as enum (
  'healthy',
  'caries',
  'filling',
  'crown',
  'root_canal',
  'fracture',
  'sealant',
  'implant',
  'missing',
  'extraction_indicated',
  'other'
);

-- ---------------------------------------------------------------------------
-- teeth_conditions: surface null = condición del diente completo (p. ej. ausente).
-- ---------------------------------------------------------------------------
create table public.teeth_conditions (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  tooth smallint not null check (public.is_valid_fdi(tooth)),
  surface public.tooth_surface,
  condition public.tooth_condition not null,
  notes text,
  recorded_by uuid references public.profiles (id) on delete set null default auth.uid(),
  recorded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index teeth_conditions_patient_idx on public.teeth_conditions (patient_id, tooth);

create trigger teeth_conditions_updated_at before update on public.teeth_conditions
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- treatments: tooth null = procedimiento general (p. ej. limpieza).
-- ---------------------------------------------------------------------------
create table public.treatments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  tooth smallint check (tooth is null or public.is_valid_fdi(tooth)),
  surfaces public.tooth_surface[] not null default '{}',
  procedure text not null,
  status public.treatment_status not null default 'planned',
  planned_date date,
  started_at timestamptz,
  completed_at timestamptz,
  notes text,
  doctor_id uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint treatments_surfaces_need_tooth check (tooth is not null or cardinality(surfaces) = 0),
  constraint treatments_dates_order check (completed_at is null or started_at is null or completed_at >= started_at)
);

create index treatments_patient_idx on public.treatments (patient_id, status);

create trigger treatments_updated_at before update on public.treatments
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.teeth_conditions enable row level security;
alter table public.treatments enable row level security;

revoke all on public.teeth_conditions, public.treatments from anon;

create policy "teeth_conditions: leer propio" on public.teeth_conditions
  for select to authenticated
  using (private.is_own_patient(patient_id));

create policy "teeth_conditions: doctor todo" on public.teeth_conditions
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));

create policy "treatments: leer propio" on public.treatments
  for select to authenticated
  using (private.is_own_patient(patient_id));

create policy "treatments: doctor todo" on public.treatments
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));
