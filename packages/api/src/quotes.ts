import type { Tables } from './database.types';

/** Zona de la clínica: la vigencia se cuenta en su calendario (igual que `accept_quote`). */
export const CLINIC_TIME_ZONE = 'America/Mexico_City';

/** Fecha de hoy (YYYY-MM-DD) en la zona de la clínica. */
export function clinicToday(now = Date.now()): string {
  // en-CA da el formato ISO YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

type QuoteLike = Pick<Tables<'quotes'>, 'status' | 'valid_until'>;

/** Pendiente y con la vigencia vencida (el día de `valid_until` aún cuenta como vigente). */
export function isQuoteExpired(q: QuoteLike, today = clinicToday()): boolean {
  return q.status === 'pending' && q.valid_until !== null && q.valid_until < today;
}

/** El paciente puede aceptarla: pendiente y vigente. */
export function canAcceptQuote(q: QuoteLike, today = clinicToday()): boolean {
  return q.status === 'pending' && !isQuoteExpired(q, today);
}
