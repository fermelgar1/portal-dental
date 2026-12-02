import type { Enums, Session } from '@portal/api';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';

import { supabase } from './supabase';

export type Role = Enums<'user_role'>;

type AuthState = {
  /** true mientras se restaura la sesión guardada o se carga el rol. */
  loading: boolean;
  session: Session | null;
  role: Role | null;
  fullName: string | null;
  /** El usuario tiene sesión pero no se pudo leer su perfil. */
  profileError: boolean;
  /** Vuelve a pedir el perfil (tras un error de red). */
  reloadProfile: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

type Profile = { userId: string; role: Role | null; fullName: string | null; error: boolean };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(!supabase);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileAttempt, setProfileAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      // Si no se puede restaurar la sesión, se muestra el login en vez de cargar para siempre.
      .catch(() => setSession(null))
      .finally(() => setSessionLoaded(true));
    // No llamar a Supabase dentro de este callback (puede bloquearse): solo guardar estado.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  useEffect(() => {
    if (!supabase || !userId) return;
    let cancelled = false;
    supabase
      .from('profiles')
      .select('role, full_name')
      .eq('id', userId)
      // maybeSingle: sin fila no es error de red (data = null → "sin perfil asignado").
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        setProfile({
          userId,
          role: data?.role ?? null,
          fullName: data?.full_name ?? null,
          error: Boolean(error),
        });
      });
    return () => {
      cancelled = true;
    };
  }, [userId, profileAttempt]);

  // Ignora un perfil de un usuario anterior mientras llega el del actual.
  const current = profile && profile.userId === userId ? profile : null;

  const value: AuthState = {
    loading: !sessionLoaded || (userId !== null && current === null),
    session,
    role: userId ? (current?.role ?? null) : null,
    fullName: current?.fullName ?? null,
    profileError: current?.error ?? false,
    reloadProfile: () => {
      setProfile(null);
      setProfileAttempt((n) => n + 1);
    },
    signOut: async () => {
      await supabase?.auth.signOut();
    },
  };

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth(): AuthState {
  const ctx = use(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
