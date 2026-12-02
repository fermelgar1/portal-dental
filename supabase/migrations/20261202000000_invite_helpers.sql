-- #3 Invitación de pacientes: helper para la edge function invite-patient (service role).
-- Si ya existe una cuenta con el correo del paciente que es de rol patient y no está ligada a
-- ningún expediente (p. ej. una invitación a medias o un expediente borrado), se reutiliza
-- en vez de dejar al paciente sin forma de ser invitado.
create function public.unlinked_patient_user_id(p_email text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select u.id
  from auth.users u
  join public.profiles pr on pr.id = u.id and pr.role = 'patient'
  where lower(u.email) = lower(p_email)
    and not exists (select 1 from public.patients p where p.profile_id = u.id)
  limit 1;
$$;

-- Lee auth.users: solo el servidor (service_role) puede llamarla, nunca el cliente.
revoke all on function public.unlinked_patient_user_id(text) from public, anon, authenticated;
grant execute on function public.unlinked_patient_user_id(text) to service_role;
