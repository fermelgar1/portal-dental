-- #6 El paciente acepta una cotización propia.
-- No se da UPDATE sobre quotes al paciente (podría tocar descuento o partidas): solo esta
-- función, que cambia el estado de 'pending' a 'accepted' si la cotización es suya y sigue vigente.
-- La vigencia se cuenta en hora de la clínica (México), día de valid_until incluido.
-- p_seen_updated_at es el updated_at de la versión que vio el paciente: si el doctor la cambió
-- después (partidas, descuento, vigencia; el trigger de quote_items también la actualiza),
-- se rechaza para no aceptar algo distinto a lo mostrado.
create function public.accept_quote(p_quote_id uuid, p_seen_updated_at timestamptz)
returns public.quote_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.quotes%rowtype;
begin
  -- La comprobación de dueño va en el WHERE: nunca se bloquean filas de otros pacientes.
  select * into q from public.quotes
  where id = p_quote_id and private.is_own_patient(patient_id)
  for update;

  if not found then
    raise exception 'quote not found' using errcode = 'P0002';
  end if;
  if q.updated_at <> p_seen_updated_at then
    raise exception 'quote changed' using errcode = 'P0001';
  end if;
  if q.status <> 'pending' then
    raise exception 'quote is not pending' using errcode = 'P0001';
  end if;
  if q.valid_until is not null
     and q.valid_until < (now() at time zone 'America/Mexico_City')::date then
    raise exception 'quote expired' using errcode = 'P0001';
  end if;

  update public.quotes set status = 'accepted' where id = p_quote_id;
  return 'accepted';
end;
$$;

revoke all on function public.accept_quote(uuid, timestamptz) from public, anon;
grant execute on function public.accept_quote(uuid, timestamptz) to authenticated;
