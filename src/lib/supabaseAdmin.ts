import { createClient } from '@supabase/supabase-js';
import { getRequiredEnv } from '@/lib/env';

// ============================================================================
// Creează clientul Supabase folosit exclusiv pe server.
// ----------------------------------------------------------------------------
// Acest client folosește cheia de server cu privilegii ridicate.
// Din acest motiv:
//   - NU trebuie apelat din browser;
//   - NU trebuie expus prin variabile NEXT_PUBLIC_*;
//   - trebuie folosit doar în route handlers sau alte porțiuni server-side.
// ============================================================================
export function getSupabaseAdmin() {
  const url = getRequiredEnv('SUPABASE_URL');
  const serviceRoleKey = getRequiredEnv('SUPABASE_SERVICE_ROLE_KEY');

  return createClient(url, serviceRoleKey, {
    auth: {
      // În această aplicație sesiunile utilizatorilor nu sunt gestionate de clientul
      // Supabase, ci de codul nostru aplicativ din auth.ts.
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
