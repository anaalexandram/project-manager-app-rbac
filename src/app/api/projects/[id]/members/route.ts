import { NextRequest, NextResponse } from 'next/server';
import { assignableProjectRoles, getProjectAccess, getProjectMembers } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

type Context = {
  params: Promise<{ id: string }>;
};

// ============================================================================
// GET /api/projects/:id/members
// ----------------------------------------------------------------------------
// Returnează membrii proiectului dacă utilizatorul are drept de vizualizare.
// ============================================================================
export async function GET(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const access = await getProjectAccess(id, currentUser);

  if (!access?.permissions.canViewProject) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  try {
    const memberships = await getProjectMembers(id);
    return NextResponse.json(memberships);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Nu am putut încărca membrii proiectului.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ============================================================================
// POST /api/projects/:id/members
// ----------------------------------------------------------------------------
// Adaugă un utilizator nou în proiect sau actualizează rolul lui dacă există deja.
// Doar owner-ul și admin-ul pot administra membrii.
// ============================================================================
export async function POST(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const access = await getProjectAccess(id, currentUser);

  if (!access) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  if (!access.permissions.canManageMembers) {
    return NextResponse.json({ error: 'Nu ai dreptul să administrezi membrii proiectului.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const userId = String(body.user_id ?? '');
  const role = String(body.role ?? '') as 'editor' | 'viewer';

  if (!userId) {
    return NextResponse.json({ error: 'Utilizatorul este obligatoriu.' }, { status: 400 });
  }

  if (!assignableProjectRoles.includes(role)) {
    return NextResponse.json({ error: 'Rolul proiectului este invalid.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  // Verificăm că proiectul și utilizatorul țintă există.
  const { data: project } = await supabase.from('projects').select('id, user_id').eq('id', id).single();
  const { data: targetUser } = await supabase.from('app_users').select('id').eq('id', userId).maybeSingle();

  if (!project || !targetUser) {
    return NextResponse.json({ error: 'Proiectul sau utilizatorul nu există.' }, { status: 404 });
  }

  // Proprietarul tehnic este întotdeauna owner și nu îl retrogradăm prin acest endpoint.
  if (project.user_id === userId) {
    return NextResponse.json(
      { error: 'Owner-ul proiectului există deja și nu poate fi schimbat din acest formular.' },
      { status: 400 },
    );
  }

  const { error } = await supabase.from('project_members').upsert(
    {
      project_id: id,
      user_id: userId,
      role,
    },
    {
      onConflict: 'project_id,user_id',
    },
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const memberships = await getProjectMembers(id);
  return NextResponse.json(memberships, { status: 201 });
}
