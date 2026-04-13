import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie, normalizeUsername } from '@/lib/auth';
import { verifyPassword } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// ============================================================================
// POST /api/auth/login
// ----------------------------------------------------------------------------
// Primește username și parolă.
// Dacă autentificarea reușește:
//   - generează o sesiune semnată;
//   - o trimite în browser ca cookie HTTP-only;
//   - întoarce datele publice ale utilizatorului, inclusiv rolul global.
// ============================================================================
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));

  // Curățăm și normalizăm input-ul pentru a evita diferențele de capitalizare.
  const username = normalizeUsername(String(body.username ?? ''));
  const password = String(body.password ?? '');

  // Validări minime și explicite.
  if (!username || !password) {
    return NextResponse.json(
      { error: 'Username-ul și parola sunt obligatorii.' },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdmin();

  // Căutăm utilizatorul după username.
  const { data: user, error } = await supabase
    .from('app_users')
    .select('id, username, password_hash, display_name, created_at, role')
    .eq('username', username)
    .single();

  // Pentru login greșit întoarcem un mesaj generic.
  if (error || !user) {
    return NextResponse.json({ error: 'Date de autentificare invalide.' }, { status: 401 });
  }

  const isPasswordValid = verifyPassword(password, user.password_hash);

  if (!isPasswordValid) {
    return NextResponse.json({ error: 'Date de autentificare invalide.' }, { status: 401 });
  }

  // Pregătim răspunsul și setăm sesiunea.
  const response = NextResponse.json(
    {
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        created_at: user.created_at,
        role: user.role,
      },
    },
    { status: 200 },
  );

  attachSessionCookie(response, {
    userId: user.id,
    username: user.username,
    displayName: user.display_name,
  });

  return response;
}
