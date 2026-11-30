import { createClient, type SupabaseClientOptions } from '@supabase/supabase-js';

import type { Database } from './database.types';

export type { Database };

export function createPortalClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<'public'>,
) {
  return createClient<Database>(url, anonKey, options);
}

export type PortalClient = ReturnType<typeof createPortalClient>;
