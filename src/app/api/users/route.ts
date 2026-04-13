import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// ============================================================================
// GET /api/users
// ----------------------------------------------------------------------------
// Returnează lista utilizatorilor aplicației.
// În proiectul demo o folosim pentru dropdown-ul de partajare a proiectelor.
// Pentru simplitate, endpoint-ul este disponibil tuturor utilizatorilor
// autentificați și nu expune date sensibile (parole / hash-uri).
// ============================================================================
export async function GET(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('app_users')
    .select('id, username, display_name, role, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
