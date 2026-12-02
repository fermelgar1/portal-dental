import { supabase } from './supabase';

export type InviteResult = { ok: true; emailSent: boolean } | { ok: false; message: string };

/** Llama a la edge function `invite-patient` (usa service role del lado del servidor). */
export async function invitePatient(patientId: string): Promise<InviteResult> {
  if (!supabase) return { ok: false, message: 'Supabase no está configurado.' };
  const { data, error } = await supabase.functions.invoke<{ emailSent?: boolean }>('invite-patient', {
    body: { patient_id: patientId },
  });
  if (!error) return { ok: true, emailSent: data?.emailSent !== false };

  // FunctionsHttpError trae la respuesta en `context`; la función devuelve { error: string }.
  const response = (error as { context?: unknown }).context;
  if (response instanceof Response) {
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) return { ok: false, message: body.error };
    } catch {
      // respuesta sin JSON
    }
  }
  return { ok: false, message: 'No se pudo enviar la invitación. Inténtalo de nuevo.' };
}
