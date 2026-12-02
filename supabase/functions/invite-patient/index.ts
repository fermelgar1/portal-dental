// #3 El doctor invita a un paciente al portal.
// Crea la cuenta ya confirmada, la liga a `patients.profile_id` y le envía su primer código de acceso.
// No se usa inviteUserByEmail: con el registro abierto desactivado (enable_signup = false), un usuario
// invitado sin confirmar no puede pedir OTP después, y quedaría bloqueado si la invitación expira.
// Usa service role: SOLO aquí, nunca en el cliente.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
// URL a la que lleva el enlace del correo (la web del portal). Opcional: si falta usa site_url.
const PORTAL_URL = Deno.env.get('PORTAL_URL');

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID =/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json(405, { error: 'Método no permitido.' });

  // 1. Quién llama: se valida su JWT y su rol con RLS (cliente con su token, no service role).
  const authorization = req.headers.get('Authorization');
  if (!authorization) return json(401, { error: 'No autenticado.' });
  const caller = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await caller.auth.getUser();
  if (userError || !userData.user) return json(401, { error: 'No autenticado.' });

  const { data: profile } = await caller
    .from('profiles')
    .select('role')
    .eq('id', userData.user.id)
    .single();
  if (profile?.role !== 'doctor') return json(403, { error: 'Solo el doctor puede invitar pacientes.' });

  // 2. Qué paciente.
  let patientId: unknown;
  try {
    ({ patient_id: patientId } = await req.json());
  } catch {
    return json(400, { error: 'Solicitud inválida.' });
  }
  if (typeof patientId !== 'string' || !UUID.test(patientId)) {
    return json(400, { error: 'patient_id inválido.' });
  }

  const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

  const { data: patient, error: patientError } = await admin
    .from('patients')
    .select('id, full_name, email, profile_id')
    .eq('id', patientId)
    .maybeSingle();
  if (patientError) return json(500, { error: 'No se pudo leer el paciente.' });
  if (!patient) return json(404, { error: 'Paciente no encontrado.' });
  if (patient.profile_id) return json(409, { error: 'Este paciente ya tiene acceso al portal.' });
  const email = patient.email?.trim().toLowerCase();
  if (!email) return json(422, { error: 'El paciente no tiene correo registrado.' });
  if (!EMAIL.test(email)) return json(422, { error: 'El correo del paciente no es válido.' });

  // 3. Cuenta (el trigger on_auth_user_created crea su profile con rol patient). Se marca el correo
  //    como confirmado porque lo registró el doctor; la propiedad se prueba al usar el código.
  let userId: string;
  let created = false;
  const { data: invited, error: createError } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: { full_name: patient.full_name },
  });
  if (invited?.user && !createError) {
    userId = invited.user.id;
    created = true;
  } else if (createError?.code === 'email_exists') {
    // Reutiliza una cuenta de paciente sin expediente (invitación a medias, expediente borrado).
    const { data: existingId, error: lookupError } = await admin.rpc('unlinked_patient_user_id', {
      p_email: email,
    });
    if (lookupError) return json(500, { error: 'No se pudo revisar la cuenta existente.' });
    if (!existingId) {
      return json(409, { error: 'Ese correo ya pertenece a otra cuenta del portal.' });
    }
    userId = existingId;
  } else if (createError?.code === 'email_address_invalid' || createError?.code === 'validation_failed') {
    return json(422, { error: 'El correo del paciente no es válido.' });
  } else {
    console.error('invite-patient: createUser', createError?.code, createError?.status);
    return json(502, { error: 'No se pudo crear la cuenta.' });
  }

  // 4. Liga la cuenta al expediente (solo si sigue sin ligar, por si hubo dos clics).
  const { data: linked, error: linkError } = await admin
    .from('patients')
    .update({ profile_id: userId })
    .eq('id', patient.id)
    .is('profile_id', null)
    .select('id');
  if (linkError || !linked?.length) {
    if (created) {
      // Si este borrado falla, la cuenta queda sin ligar y el paso 3 la reutiliza en el siguiente intento.
      const { error: deleteError } = await admin.auth.admin.deleteUser(userId);
      if (deleteError) console.error('invite-patient: rollback deleteUser', deleteError.code, deleteError.status);
    }
    return json(409, { error: 'No se pudo ligar la cuenta al paciente. Inténtalo de nuevo.' });
  }

  // 5. Primer correo de acceso (plantilla magic_link: código para la app + enlace para la web).
  const { error: otpError } = await caller.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: PORTAL_URL },
  });
  if (otpError) {
    // La cuenta ya existe y está ligada: el paciente puede pedir su código desde la app.
    console.error('invite-patient: signInWithOtp', otpError.code, otpError.status);
    return json(200, { ok: true, emailSent: false });
  }

  return json(200, { ok: true, emailSent: true });
});
