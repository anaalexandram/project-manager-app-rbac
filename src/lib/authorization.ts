import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import type {
  AuthenticatedUser,
  EffectiveProjectRole,
  ProjectMembershipRole,
  ProjectPermissions,
} from '@/types/auth';
import type { ProjectMember } from '@/types/project';

// ============================================================================
// Acest fișier concentrează regulile de autorizare ale aplicației.
// ----------------------------------------------------------------------------
// Autentificarea răspunde la întrebarea:
//   "Cine este utilizatorul curent?"
//
// Autorizarea răspunde la întrebarea:
//   "Ce are voie să facă utilizatorul curent?"
//
// În această versiune avem două niveluri de drepturi:
//   1. rol global de aplicație:
//        - admin
//        - member
//   2. rol în interiorul unui proiect:
//        - owner
//        - editor
//        - viewer
// ============================================================================

export const projectMembershipRoles: ProjectMembershipRole[] = ['owner', 'editor', 'viewer'];
export const assignableProjectRoles: Exclude<ProjectMembershipRole, 'owner'>[] = ['editor', 'viewer'];

// Transformă un rol efectiv în setul complet de permisiuni.
// ----------------------------------------------------------------------------
// Reține ideea principală:
//   - admin și owner au control total;
//   - editor poate modifica proiectul și task-urile;
//   - viewer poate doar vedea.
export function buildPermissionsForRole(role: EffectiveProjectRole): ProjectPermissions {
  if (role === 'admin' || role === 'owner') {
    return {
      canViewProject: true,
      canEditProject: true,
      canDeleteProject: true,
      canManageTasks: true,
      canManageMembers: true,
    };
  }

  if (role === 'editor') {
    return {
      canViewProject: true,
      canEditProject: true,
      canDeleteProject: false,
      canManageTasks: true,
      canManageMembers: false,
    };
  }

  return {
    canViewProject: true,
    canEditProject: false,
    canDeleteProject: false,
    canManageTasks: false,
    canManageMembers: false,
  };
}

// Returnează proiectul minimal, dacă există.
async function getProjectRecord(projectId: string) {
  const supabase = getSupabaseAdmin();

  const { data: project } = await supabase
    .from('projects')
    .select('id, user_id')
    .eq('id', projectId)
    .maybeSingle();

  return project;
}

// Găsește rolul de proiect al utilizatorului curent.
// ----------------------------------------------------------------------------
// Pentru admin nu mai este nevoie de membership explicit.
// Admin-ul primește direct rolul efectiv `admin`.
export async function getEffectiveProjectRole(
  projectId: string,
  currentUser: AuthenticatedUser,
): Promise<EffectiveProjectRole | null> {
  const project = await getProjectRecord(projectId);

  if (!project) {
    return null;
  }

  if (currentUser.role === 'admin') {
    return 'admin';
  }

  // Fallback defensiv: dacă user-ul este proprietarul tehnic al proiectului,
  // îl considerăm owner chiar dacă tabela project_members nu a fost populată.
  if (project.user_id === currentUser.id) {
    return 'owner';
  }

  const supabase = getSupabaseAdmin();

  const { data: membership } = await supabase
    .from('project_members')
    .select('role')
    .eq('project_id', projectId)
    .eq('user_id', currentUser.id)
    .maybeSingle();

  return membership?.role ?? null;
}

// Returnează atât rolul efectiv, cât și permisiunile asociate.
export async function getProjectAccess(projectId: string, currentUser: AuthenticatedUser) {
  const effectiveRole = await getEffectiveProjectRole(projectId, currentUser);

  if (!effectiveRole) {
    return null;
  }

  return {
    effectiveRole,
    permissions: buildPermissionsForRole(effectiveRole),
  };
}

// Listează proiectele vizibile pentru un utilizator.
// ----------------------------------------------------------------------------
// Admin vede tot.
// Member vede proiectele în care:
//   - este owner tehnic; sau
//   - are un rând în project_members.
export async function listVisibleProjects(currentUser: AuthenticatedUser) {
  const supabase = getSupabaseAdmin();

  if (currentUser.role === 'admin') {
    const { data, error } = await supabase
      .from('projects')
      .select('id, name, description, status, owner, due_date, created_at, tasks(count)')
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    return (data ?? []).map((project) => ({
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      owner: project.owner,
      due_date: project.due_date,
      created_at: project.created_at,
      task_count: Array.isArray(project.tasks) ? project.tasks[0]?.count ?? 0 : 0,
      current_user_role: 'admin' as const,
      permissions: buildPermissionsForRole('admin'),
    }));
  }

  // Luăm membership-urile explicite ale user-ului.
  const { data: memberships, error: membershipsError } = await supabase
    .from('project_members')
    .select('project_id, role')
    .eq('user_id', currentUser.id);

  if (membershipsError) {
    throw membershipsError;
  }

  // Luăm și proiectele deținute tehnic de utilizator, ca fallback și pentru a
  // acoperi scenarii de migrare parțială.
  const { data: ownedProjects, error: ownedProjectsError } = await supabase
    .from('projects')
    .select('id')
    .eq('user_id', currentUser.id);

  if (ownedProjectsError) {
    throw ownedProjectsError;
  }

  const roleByProjectId = new Map<string, EffectiveProjectRole>();

  for (const membership of memberships ?? []) {
    roleByProjectId.set(membership.project_id, membership.role);
  }

  for (const project of ownedProjects ?? []) {
    roleByProjectId.set(project.id, 'owner');
  }

  const projectIds = [...roleByProjectId.keys()];

  if (projectIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('projects')
    .select('id, name, description, status, owner, due_date, created_at, tasks(count)')
    .in('id', projectIds)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []).map((project) => {
    const effectiveRole = roleByProjectId.get(project.id) ?? 'viewer';

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      status: project.status,
      owner: project.owner,
      due_date: project.due_date,
      created_at: project.created_at,
      task_count: Array.isArray(project.tasks) ? project.tasks[0]?.count ?? 0 : 0,
      current_user_role: effectiveRole,
      permissions: buildPermissionsForRole(effectiveRole),
    };
  });
}

// Returnează lista membrilor unui proiect, cu datele utilizatorilor atașate.
export async function getProjectMembers(projectId: string): Promise<ProjectMember[]> {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from('project_members')
    .select(
      'project_id, user_id, role, created_at, user:app_users(id, username, display_name, role, created_at)',
    )
    .eq('project_id', projectId)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map((membership) => ({
    project_id: membership.project_id,
    user_id: membership.user_id,
    role: membership.role,
    created_at: membership.created_at,
    user: Array.isArray(membership.user) ? membership.user[0] : membership.user,
  }));
}

// Creează membership-ul de owner imediat după crearea unui proiect nou.
export async function ensureOwnerMembership(projectId: string, ownerUserId: string) {
  const supabase = getSupabaseAdmin();

  const { error } = await supabase.from('project_members').upsert(
    {
      project_id: projectId,
      user_id: ownerUserId,
      role: 'owner',
    },
    {
      onConflict: 'project_id,user_id',
    },
  );

  if (error) {
    throw error;
  }
}
