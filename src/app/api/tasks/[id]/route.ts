import { NextRequest, NextResponse } from 'next/server';
import { getProjectAccess } from '@/lib/authorization';
import { getCurrentUserFromRequest } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type { TaskStatus } from '@/types/project';

// ============================================================================
// Endpoint-uri pentru un task individual.
// ----------------------------------------------------------------------------
// Pentru securitate, identificăm mai întâi proiectul părinte al task-ului și apoi
// verificăm rolul utilizatorului în acel proiect.
// ============================================================================
const allowedStatuses: TaskStatus[] = ['todo', 'doing', 'done'];

export const runtime = 'nodejs';

type Context = {
  params: Promise<{ id: string }>;
};

// Găsește proiectul părinte al task-ului.
async function getTaskWithProject(taskId: string) {
  const supabase = getSupabaseAdmin();

  const { data: task } = await supabase
    .from('tasks')
    .select('id, project_id')
    .eq('id', taskId)
    .maybeSingle();

  return task;
}

// ============================================================================
// PATCH /api/tasks/:id
// ----------------------------------------------------------------------------
// Actualizează parțial un task existent.
// ============================================================================
export async function PATCH(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const task = await getTaskWithProject(id);

  if (!task) {
    return NextResponse.json({ error: 'Task-ul nu a fost găsit.' }, { status: 404 });
  }

  const access = await getProjectAccess(task.project_id, currentUser);

  if (!access?.permissions.canManageTasks) {
    return NextResponse.json({ error: 'Nu ai dreptul să modifici acest task.' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const updates: Record<string, string | null> = {};

  if (typeof body.title === 'string') {
    const title = body.title.trim();
    if (!title) {
      return NextResponse.json({ error: 'Titlul task-ului nu poate fi gol.' }, { status: 400 });
    }
    updates.title = title;
  }

  if (typeof body.details === 'string' || body.details === null) {
    updates.details = body.details ? String(body.details).trim() : null;
  }

  if (typeof body.assignee === 'string' || body.assignee === null) {
    updates.assignee = body.assignee ? String(body.assignee).trim() : null;
  }

  if (typeof body.status === 'string') {
    const status = body.status as TaskStatus;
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
    .from('tasks')
    .update(updates)
    .eq('id', id)
    .select('id, project_id, title, details, status, assignee, created_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// ============================================================================
// DELETE /api/tasks/:id
// ----------------------------------------------------------------------------
// Șterge task-ul identificat prin id.
// ============================================================================
export async function DELETE(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const currentUser = await getCurrentUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: 'Autentificare necesară.' }, { status: 401 });
  }

  const task = await getTaskWithProject(id);

  if (!task) {
    return NextResponse.json({ error: 'Task-ul nu a fost găsit.' }, { status: 404 });
  }

  const access = await getProjectAccess(task.project_id, currentUser);

  if (!access?.permissions.canManageTasks) {
    return NextResponse.json({ error: 'Nu ai dreptul să ștergi acest task.' }, { status: 403 });
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('tasks').delete().eq('id', id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
