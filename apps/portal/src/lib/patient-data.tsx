import type { Tables } from '@portal/api';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { useAuth } from './auth';
import { supabase } from './supabase';

// Solo las columnas que muestra el portal (las notas clínicas internas no se piden).
export type Treatment = Pick<
  Tables<'treatments'>,
  'id' | 'tooth' | 'surfaces' | 'procedure' | 'status' | 'planned_date' | 'completed_at'
>;
export type Appointment = Pick<Tables<'appointments'>, 'id' | 'starts_at' | 'ends_at' | 'status' | 'reason'>;

type PatientData =
  | { state: 'loading' }
  | { state: 'error' }
  /** La cuenta no está ligada a ningún expediente. */
  | { state: 'no-record' }
  | { state: 'ready'; treatments: Treatment[]; appointments: Appointment[] };

type PatientDataContext = { data: PatientData; reload: () => void };

const Context = createContext<PatientDataContext | null>(null);

async function fetchPatientData(userId: string): Promise<PatientData> {
  if (!supabase) return { state: 'error' };
  // RLS ya limita al paciente a lo suyo; el filtro explícito deja clara la intención.
  const patient = await supabase.from('patients').select('id').eq('profile_id', userId).maybeSingle();
  if (patient.error) return { state: 'error' };
  if (!patient.data) return { state: 'no-record' };

  const patientId = patient.data.id;
  const [treatments, appointments] = await Promise.all([
    supabase
      .from('treatments')
      .select('id, tooth, surfaces, procedure, status, planned_date, completed_at')
      .eq('patient_id', patientId)
      .order('created_at'),
    supabase
      .from('appointments')
      .select('id, starts_at, ends_at, status, reason')
      .eq('patient_id', patientId)
      .order('starts_at'),
  ]);
  if (treatments.error || appointments.error) return { state: 'error' };
  return { state: 'ready', treatments: treatments.data ?? [], appointments: appointments.data ?? [] };
}

/** Carga una vez los datos del paciente para todas las pantallas del portal. */
export function PatientDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [data, setData] = useState<PatientData>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchPatientData(userId)
      .catch((): PatientData => ({ state: 'error' }))
      .then((next) => {
        if (!cancelled) setData(next);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const reload = () => {
    setData({ state: 'loading' });
    setAttempt((n) => n + 1);
  };

  return <Context value={{ data, reload }}>{children}</Context>;
}

export function usePatientData(): PatientDataContext {
  const ctx = use(Context);
  if (!ctx) throw new Error('usePatientData debe usarse dentro de <PatientDataProvider>');
  return ctx;
}
