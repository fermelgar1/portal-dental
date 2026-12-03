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
// `amount` y `total` son columnas generadas de operandos NOT NULL: nunca son null,
// aunque los tipos generados las marquen así.
export type QuoteItem = Pick<
  Tables<'quote_items'>,
  'id' | 'position' | 'description' | 'tooth' | 'quantity' | 'unit_price'
> & { amount: number };
// Las notas de la cotización no se piden: pueden ser internas, como las de tratamientos.
export type Quote = Pick<
  Tables<'quotes'>,
  'id' | 'status' | 'currency' | 'subtotal' | 'discount' | 'valid_until' | 'created_at' | 'updated_at'
> & { total: number; quote_items: QuoteItem[] };

type PatientData =
  | { state: 'loading' }
  | { state: 'error' }
  /** La cuenta no está ligada a ningún expediente. */
  | { state: 'no-record' }
  | { state: 'ready'; treatments: Treatment[]; appointments: Appointment[]; quotes: Quote[] };

type PatientDataContext = {
  data: PatientData;
  /** Vuelve a cargar mostrando el indicador de carga. */
  reload: () => void;
  /** Vuelve a cargar en segundo plano: se siguen mostrando los datos actuales mientras tanto. */
  refresh: () => void;
};

const Context = createContext<PatientDataContext | null>(null);

async function fetchPatientData(userId: string): Promise<PatientData> {
  if (!supabase) return { state: 'error' };
  // RLS ya limita al paciente a lo suyo; el filtro explícito deja clara la intención.
  const patient = await supabase.from('patients').select('id').eq('profile_id', userId).maybeSingle();
  if (patient.error) return { state: 'error' };
  if (!patient.data) return { state: 'no-record' };

  const patientId = patient.data.id;
  const [treatments, appointments, quotes] = await Promise.all([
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
    supabase
      .from('quotes')
      .select(
        'id, status, currency, subtotal, discount, total, valid_until, created_at, updated_at, ' +
          'quote_items(id, position, description, tooth, quantity, unit_price, amount)',
      )
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false })
      .order('position', { referencedTable: 'quote_items' })
      .returns<Quote[]>(),
  ]);
  if (treatments.error || appointments.error || quotes.error) return { state: 'error' };
  return {
    state: 'ready',
    treatments: treatments.data ?? [],
    appointments: appointments.data ?? [],
    quotes: quotes.data ?? [],
  };
}

/** Carga una vez los datos del paciente para todas las pantallas del portal. */
export function PatientDataProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  // Se guarda de quién son los datos: nunca se muestran los de una sesión anterior.
  const [loaded, setLoaded] = useState<{ userId: string; data: PatientData } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetchPatientData(userId)
      .catch((): PatientData => ({ state: 'error' }))
      .then((next) => {
        if (!cancelled) setLoaded({ userId, data: next });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, attempt]);

  const data: PatientData = loaded && loaded.userId === userId ? loaded.data : { state: 'loading' };
  const reload = () => {
    setLoaded(null);
    setAttempt((n) => n + 1);
  };

  const refresh = () => setAttempt((n) => n + 1);

  return <Context value={{ data, reload, refresh }}>{children}</Context>;
}

export function usePatientData(): PatientDataContext {
  const ctx = use(Context);
  if (!ctx) throw new Error('usePatientData debe usarse dentro de <PatientDataProvider>');
  return ctx;
}
