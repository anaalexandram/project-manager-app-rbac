import { NextRequest, NextResponse } from 'next/server';
import { ensureOwnerMembership, listVisibleProjects } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { ProjectStatus } from '@/types/project';

// ============================================================================
// Acest fișier definește endpoint-urile pentru lista de proiecte.
// În versiunea RBAC:
//   - admin vede toate proiectele;
//   - utilizatorul normal vede doar proiectele la care are acces;
//   - la creare, proiectul primește automat un membership de tip owner.
// ============================================================================

const allowedStatuses: ProjectStatus[] = ['planned', 'active', 'on_hold', 'completed'];

export const runtime = 'nodejs';

// ============================================================================
// GET /api/projects
// ----------------------------------------------------------------------------
// Returnează toate proiectele vizibile pentru utilizatorul autentificat.
// ============================================================================
export async function GET(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  try {
    const projects = await listVisibleProjects(currentUser);
    return NextResponse.json(projects);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Nu am putut încărca proiectele.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// ============================================================================
// POST /api/projects
// ----------------------------------------------------------------------------
// Creează un proiect nou pentru utilizatorul autentificat.
// Toți utilizatorii autentificați pot crea proiecte, iar creatorul devine owner.
// ============================================================================
export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  const name = String(body.name ?? '').trim();
  const description = body.description ? String(body.description).trim() : null;
  /*const owner =
    body.owner && String(body.owner).trim()
      ? String(body.owner).trim()
      : currentUser.display_name || currentUser.username;*/
  const owner = currentUser.display_name || currentUser.username;
  const dueDate = body.due_date ? String(body.due_date) : null;
  const status = String(body.status ?? 'planned') as ProjectStatus;

  if (!name) {
    return NextResponse.json({ error: 'Numele proiectului este obligatoriu.' }, { status: 400 });
  }

  if (!allowedStatuses.includes(status)) {
    return NextResponse.json({ error: 'Status invalid.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('projects')
    .insert({
      name,
      description,
      owner,
      due_date: dueDate || null,
      status,
      user_id: currentUser.id,
    })
    .select('id, name, description, status, owner, due_date, created_at')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: error?.message ?? 'Nu am putut crea proiectul.' }, { status: 500 });
  }

  // Adăugăm explicit membership-ul owner pentru a păstra modelul de drepturi
  // coerent și în tabela project_members.
  try {
    await ensureOwnerMembership(data.id, currentUser.id);
  } catch (membershipError) {
    return NextResponse.json(
      {
        error:
          membershipError instanceof Error
            ? membershipError.message
            : 'Proiectul a fost creat, dar membership-ul owner nu a putut fi salvat.',
      },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      ...data,
      current_user_role: currentUser.role === 'admin' ? 'admin' : 'owner',
    },
    { status: 201 },
  );
}
