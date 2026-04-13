import { NextRequest, NextResponse } from 'next/server';
import { getProjectAccess } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { TaskStatus } from '@/types/project';

// ============================================================================
// Endpoint pentru crearea unui task în contextul unui proiect.
// ----------------------------------------------------------------------------
// În versiunea cu roluri:
//   - admin / owner / editor pot crea task-uri;
//   - viewer poate doar citi proiectul, nu și modifica.
// ============================================================================
const allowedStatuses: TaskStatus[] = ['todo', 'doing', 'done'];

export const runtime = 'nodejs';

type Context = {
  params: Promise<{ id: string }>;
};

// ============================================================================
// POST /api/projects/:id/tasks
// ----------------------------------------------------------------------------
// Creează un task nou pentru proiectul din URL dacă utilizatorul are permisiune
// de management asupra task-urilor acelui proiect.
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

  if (!access.permissions.canManageTasks) {
    return NextResponse.json({ error: 'Nu ai dreptul să adaugi task-uri în acest proiect.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const title = String(body.title ?? '').trim();
  const details = body.details ? String(body.details).trim() : null;
  const assignee = body.assignee ? String(body.assignee).trim() : null;
  const status = String(body.status ?? 'todo') as TaskStatus;

  if (!title) {
    return NextResponse.json({ error: 'Titlul task-ului este obligatoriu.' }, { status: 400 });
  }

  if (!allowedStatuses.includes(status)) {
    return NextResponse.json({ error: 'Status invalid.' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      project_id: id,
      title,
      details,
      assignee,
      status,
    })
    .select('id, project_id, title, details, status, assignee, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
