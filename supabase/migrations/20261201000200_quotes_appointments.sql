-- #2 Presupuestos (quotes + quote_items) y citas.

create type public.quote_status as enum ('pending', 'accepted', 'paid', 'rejected');
create type public.appointment_status as enum ('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show');

-- ---------------------------------------------------------------------------
-- quotes: subtotal lo mantiene un trigger desde quote_items; total = subtotal - descuento.
-- ---------------------------------------------------------------------------
create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  status public.quote_status not null default 'pending',
  currency char(3) not null default 'MXN',
  subtotal numeric(12, 2) not null default 0 check (subtotal >= 0),
  discount numeric(12, 2) not null default 0 check (discount >= 0),
  total numeric(12, 2) generated always as (subtotal - discount) stored,
  valid_until date,
  notes text,
  created_by uuid references public.profiles (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint quotes_discount_le_subtotal check (discount <= subtotal)
);

create index quotes_patient_idx on public.quotes (patient_id, status);

create trigger quotes_updated_at before update on public.quotes
  for each row execute function private.set_updated_at();

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  treatment_id uuid references public.treatments (id) on delete set null,
  position smallint not null default 0,
  description text not null,
  tooth smallint check (tooth is null or public.is_valid_fdi(tooth)),
  quantity integer not null default 1 check (quantity > 0),
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  amount numeric(12, 2) generated always as (quantity * unit_price) stored
);

create index quote_items_quote_idx on public.quote_items (quote_id, position);

create function private.recalc_quote_subtotal()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  ids uuid[];
begin
  if tg_op = 'DELETE' then
    ids := array[old.quote_id];
  elsif tg_op = 'UPDATE' and new.quote_id <> old.quote_id then
    ids := array[old.quote_id, new.quote_id];
  else
    ids := array[new.quote_id];
  end if;

  update public.quotes q
  set subtotal = coalesce((select sum(i.amount) from public.quote_items i where i.quote_id = q.id), 0)
  where q.id = any (ids);

  return null;
end;
$$;

create trigger quote_items_recalc after insert or update or delete on public.quote_items
  for each row execute function private.recalc_quote_subtotal();

-- ---------------------------------------------------------------------------
-- appointments
-- ---------------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients (id) on delete cascade,
  doctor_id uuid references public.profiles (id) on delete set null default auth.uid(),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'scheduled',
  reason text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_order check (ends_at > starts_at)
);

create index appointments_patient_idx on public.appointments (patient_id, starts_at);
create index appointments_starts_idx on public.appointments (starts_at);

create trigger appointments_updated_at before update on public.appointments
  for each row execute function private.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.appointments enable row level security;

revoke all on public.quotes, public.quote_items, public.appointments from anon;

create policy "quotes: leer propio" on public.quotes
  for select to authenticated
  using (private.is_own_patient(patient_id));

create policy "quotes: doctor todo" on public.quotes
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));

create policy "quote_items: leer propio" on public.quote_items
  for select to authenticated
  using (exists (
    select 1 from public.quotes q
    where q.id = quote_id and private.is_own_patient(q.patient_id)
  ));

create policy "quote_items: doctor todo" on public.quote_items
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));

create policy "appointments: leer propio" on public.appointments
  for select to authenticated
  using (private.is_own_patient(patient_id));

create policy "appointments: doctor todo" on public.appointments
  for all to authenticated
  using ((select private.is_doctor()))
  with check ((select private.is_doctor()));
