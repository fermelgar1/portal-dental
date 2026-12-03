-- #6 El paciente acepta una cotización propia.
-- No se da UPDATE sobre quotes al paciente (podría tocar descuento o partidas): solo esta
-- función, que cambia el estado de 'pending' a 'accepted' si la cotización es suya y sigue vigente.
-- La vigencia se cuenta en hora de la clínica (México), día de valid_until incluido.
create function public.accept_quote(p_quote_id uuid)
returns public.quote_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  q public.quotes%rowtype;
begin
  select * into q from public.quotes where id = p_quote_id for update;

  if not found or not private.is_own_patient(q.patient_id) then
    raise exception 'quote not found' using errcode = 'P0002';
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

revoke all on function public.accept_quote(uuid) from public, anon;
grant execute on function public.accept_quote(uuid) to authenticated;
