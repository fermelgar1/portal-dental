import type { Enums, Tables } from './database.types';

export type PlanProgress = { done: number; total: number; /** 0–100, entero. */ percent: number };

/** Avance del plan: tratamientos realizados sobre el total (planeados + en curso + realizados). */
export function planProgress(treatments: readonly Pick<Tables<'treatments'>, 'status'>[]): PlanProgress {
  const total = treatments.length;
  const done = treatments.filter((t) => t.status === 'done').length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

const ACTIVE_APPOINTMENT: ReadonlySet<Enums<'appointment_status'>> = new Set(['scheduled', 'confirmed']);

type AppointmentLike = Pick<Tables<'appointments'>, 'starts_at' | 'status'>;

/** Próxima cita agendada o confirmada que aún no empieza; null si no hay. */
export function nextAppointment<T extends AppointmentLike>(appointments: readonly T[], now = Date.now()): T | null {
  let next: T | null = null;
  for (const a of appointments) {
    const start = Date.parse(a.starts_at);
    if (start < now || !ACTIVE_APPOINTMENT.has(a.status)) continue;
    if (!next || start < Date.parse(next.starts_at)) next = a;
  }
  return next;
}
