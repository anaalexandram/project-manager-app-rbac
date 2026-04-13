import { NextRequest, NextResponse } from 'next/server';
import { buildPermissionsForRole, getProjectAccess, getProjectMembers } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { ProjectStatus } from '@/types/project';

// ============================================================================
// Endpoint-uri pentru un proiect individual.
// ----------------------------------------------------------------------------
// În versiunea RBAC, accesul nu mai este limitat doar la owner-ul tehnic.
// În schimb, verificăm explicit rolul utilizatorului în proiect.
// ============================================================================

const allowedStatuses: ProjectStatus[] = ['planned', 'active', 'on_hold', 'completed'];

export const runtime = 'nodejs';

type Context = {
  params: Promise<{ id: string }>;
};

// ============================================================================
// GET /api/projects/:id
// ----------------------------------------------------------------------------
// Returnează datele complete ale unui proiect, inclusiv task-urile și membrii.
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

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('projects')
    .select(
      'id, name, description, status, owner, due_date, created_at, tasks(id, project_id, title, details, status, assignee, created_at)',
    )
    .eq('id', id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  // Sortăm task-urile pentru o afișare stabilă.
  const rank: Record<string, number> = { todo: 0, doing: 1, done: 2 };
  const memberships = await getProjectMembers(id);

  const project = {
    ...data,
    tasks: [...(data.tasks ?? [])].sort((a, b) => {
      if (a.status === b.status) {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return rank[a.status] - rank[b.status];
    }),
    current_user_role: access.effectiveRole,
    permissions: access.permissions,
    memberships,
  };

  return NextResponse.json(project);
}

// ============================================================================
// PATCH /api/projects/:id
// ----------------------------------------------------------------------------
// Actualizează câmpurile unui proiect existent, dar numai dacă utilizatorul are
// drept de editare asupra proiectului.
// ============================================================================
export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const access = await getProjectAccess(id, currentUser);

  if (!access) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  if (!access.permissions.canEditProject) {
    return NextResponse.json({ error: 'Nu ai dreptul să modifici acest proiect.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, string | null> = {};

  if (typeof body.name === 'string') {
    const name = body.name.trim();
    if (!name) {
      return NextResponse.json({ error: 'Numele proiectului nu poate fi gol.' }, { status: 400 });
    }
    updates.name = name;
  }

  if (typeof body.description === 'string' || body.description === null) {
    updates.description = body.description ? String(body.description).trim() : null;
  }

  if (typeof body.owner === 'string' || body.owner === null) {
    updates.owner = body.owner ? String(body.owner).trim() : null;
  }

  if (typeof body.due_date === 'string' || body.due_date === null) {
    updates.due_date = body.due_date || null;
  }

  if (typeof body.status === 'string') {
    const status = body.status as ProjectStatus;
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json({ error: 'Status invalid.' }, { status: 400 });
    }
    updates.status = status;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nu există câmpuri valide de actualizat.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select('id, name, description, status, owner, due_date, created_at')
    .single();

  if (error || !data) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  return NextResponse.json({
    ...data,
    current_user_role: access.effectiveRole,
    permissions: buildPermissionsForRole(access.effectiveRole),
  });
}

// ============================================================================
// DELETE /api/projects/:id
// ----------------------------------------------------------------------------
// Șterge proiectul curent.
// Doar owner-ul sau admin-ul pot șterge proiectul.
// ============================================================================
export async function DELETE(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const access = await getProjectAccess(id, currentUser);

  if (!access) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  if (!access.permissions.canDeleteProject) {
    return NextResponse.json({ error: 'Nu ai dreptul să ștergi acest proiect.' }, { status: 403 });
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id)
    .select('id');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data || data.length === 0) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
