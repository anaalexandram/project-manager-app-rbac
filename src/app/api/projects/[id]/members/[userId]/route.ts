import { NextRequest, NextResponse } from 'next/server';
import { assignableProjectRoles, getProjectAccess, getProjectMembers } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

type Context = {
  params: Promise<{ id: string; userId: string }>;
};

// ============================================================================
// PATCH /api/projects/:id/members/:userId
// ----------------------------------------------------------------------------
// Actualizează rolul unui membru din proiect.
// ============================================================================
export async function PATCH(request: NextRequest, context: Context) {
  const { id, userId } = await context.params;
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
  const role = String(body.role ?? '') as 'editor' | 'viewer';

  if (!assignableProjectRoles.includes(role)) {
    return NextResponse.json({ error: 'Rolul proiectului este invalid.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: project } = await supabase.from('projects').select('user_id').eq('id', id).single();

  if (!project) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  if (project.user_id === userId) {
    return NextResponse.json({ error: 'Rolul owner-ului nu poate fi modificat.' }, { status: 400 });
  }

  const { error } = await supabase
    .from('project_members')
    .update({ role })
    .eq('project_id', id)
    .eq('user_id', userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const memberships = await getProjectMembers(id);
  return NextResponse.json(memberships);
}

// ============================================================================
// DELETE /api/projects/:id/members/:userId
// ----------------------------------------------------------------------------
// Elimină un membru din proiect.
// ============================================================================
export async function DELETE(request: NextRequest, context: Context) {
  const { id, userId } = await context.params;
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

  const supabase = getSupabaseAdmin();
  const { data: project } = await supabase.from('projects').select('user_id').eq('id', id).single();

  if (!project) {
    return NextResponse.json({ error: 'Proiectul nu a fost găsit.' }, { status: 404 });
  }

  if (project.user_id === userId) {
    return NextResponse.json({ error: 'Owner-ul nu poate fi eliminat din proiect.' }, { status: 400 });
  }

  const { error } = await supabase
    .from('project_members')
    .delete()
    .eq('project_id', id)
    .eq('user_id', userId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const memberships = await getProjectMembers(id);
  return NextResponse.json(memberships);
}
