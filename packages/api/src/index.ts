import { createClient, type SupabaseClientOptions } from '@supabase/supabase-js';

import type { Database } from './database.types';

export type { Database };
export type { Session, User } from '@supabase/supabase-js';
export type { Enums, Json, Tables, TablesInsert, TablesUpdate } from './database.types';
export { Constants } from './database.types';

export function createPortalClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<'public'>,
) {
  return createClient<Database>(url, anonKey, options);
}

export type PortalClient = ReturnType<typeof createPortalClient>;
export { isUpcomingAppointment, nextAppointment, planProgress, type PlanProgress } from './clinical';
export { canAcceptQuote, clinicToday, isQuoteExpired, CLINIC_TIME_ZONE } from './quotes';
