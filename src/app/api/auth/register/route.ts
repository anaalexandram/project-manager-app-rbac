import { NextRequest, NextResponse } from 'next/server';
import { attachSessionCookie, isValidUsername, normalizeUsername } from '@/lib/auth';
import { hashPassword, validatePassword } from '@/lib/password';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// ============================================================================
// POST /api/auth/register
// ----------------------------------------------------------------------------
// Creează utilizatorul nou în tabela app_users și îl autentifică imediat.
// Toți utilizatorii creați prin register devin implicit `member`.
// Rolul `admin` este rezervat migrărilor sau managementului manual.
// ============================================================================
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));

  // Extragem și normalizăm valorile venite din formular.
  const username = normalizeUsername(String(body.username ?? ''));
  const password = String(body.password ?? '');
  const displayName = body.display_name ? String(body.display_name).trim() : null;

  // Validăm username-ul.
  if (!isValidUsername(username)) {
    return NextResponse.json(
      {
        error:
          'Username-ul trebuie să aibă 3-32 caractere și poate conține doar litere, cifre, punct, underscore sau minus.',
      },
      { status: 400 },
    );
  }

  // Validăm parola prin helper-ul centralizat.
  const passwordValidationError = validatePassword(password);
  if (passwordValidationError) {
    return NextResponse.json({ error: passwordValidationError }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Verificăm explicit existența username-ului pentru a oferi un mesaj clar.
  const { data: existingUser } = await supabase
    .from('app_users')
    .select('id')
    .eq('username', username)
    .maybeSingle();

  if (existingUser) {
    return NextResponse.json({ error: 'Există deja un cont cu acest username.' }, { status: 409 });
  }

  // Hash-uim parola înainte de salvare.
  const passwordHash = hashPassword(password);

  const { data: user, error } = await supabase
    .from('app_users')
    .insert({
      username,
      password_hash: passwordHash,
      display_name: displayName,
      role: 'member',
    })
    .select('id, username, display_name, created_at, role')
    .single();

  if (error || !user) {
    // În cazuri rare pot exista două request-uri concurente pentru același username.
    if (error?.code === '23505') {
      return NextResponse.json({ error: 'Există deja un cont cu acest username.' }, { status: 409 });
    }

    return NextResponse.json(
      { error: error?.message ?? 'Nu am putut crea utilizatorul.' },
      { status: 500 },
    );
  }

  // Setăm sesiunea imediat după register.
  const response = NextResponse.json({ user }, { status: 201 });

  attachSessionCookie(response, {
    userId: user.id,
    username: user.username,
    displayName: user.display_name,
  });

  return response;
}
