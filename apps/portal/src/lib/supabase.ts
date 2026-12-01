import { createPortalClient } from '@portal/api';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

// La persistencia de sesión por plataforma (SecureStore / localStorage) llega en #3.
export const supabase = isSupabaseConfigured ? createPortalClient(url!, anonKey!) : null;
