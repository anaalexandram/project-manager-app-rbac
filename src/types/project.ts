import type { EffectiveProjectRole, ProjectMembershipRole, ProjectPermissions } from '@/types/auth';

// ============================================================================
// Tipurile principale de business ale aplicației.
// ----------------------------------------------------------------------------
// Aceste valori trebuie păstrate sincronizate cu:
//   - constrângerile SQL din migrații;
//   - validările din endpoint-uri;
//   - opțiunile afișate în formulare.
// ============================================================================

// Statusuri valide pentru proiecte.
export type ProjectStatus = 'planned' | 'active' | 'on_hold' | 'completed';

// Statusuri valide pentru task-uri.
export type TaskStatus = 'todo' | 'doing' | 'done';

// Modelul TypeScript pentru un proiect.
export type Project = {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  owner: string | null;
  due_date: string | null;
  created_at: string;

  // user_id rămâne proprietarul tehnic al proiectului.
  // Acesta este utilizatorul care a creat / deține proiectul.
  user_id?: string;

  // Relația cu task-urile este opțională deoarece unele endpoint-uri returnează
  // doar lista proiectelor fără detaliile fiecărui task.
  tasks?: Task[];
};

// Modelul TypeScript pentru un task.
export type Task = {
  id: string;
  project_id: string;
  title: string;
  details: string | null;
  status: TaskStatus;
  assignee: string | null;
  created_at: string;
};

// Rezumatul unui utilizator afișat în liste și dropdown-uri.
export type UserSummary = {
  id: string;
  username: string;
  display_name: string | null;
  role: 'admin' | 'member';
  created_at?: string;
};

// Membru al unui proiect, cu rolul lui explicit.
export type ProjectMember = {
  project_id: string;
  user_id: string;
  role: ProjectMembershipRole;
  created_at: string;
  user: UserSummary;
};

// Date returnate în dashboard pentru fiecare proiect vizibil.
export type ProjectListItem = {
  id: string;
  name: string;
  description: string | null;
  owner: string | null;
  due_date: string | null;
  status: ProjectStatus;
  task_count: number;
  current_user_role: EffectiveProjectRole;
  permissions: ProjectPermissions;
};

// Date returnate de pagina de detaliu a unui proiect.
export type ProjectDetailsData = {
  id: string;
  name: string;
  description: string | null;
  owner: string | null;
  due_date: string | null;
  status: ProjectStatus;
  created_at: string;
  tasks: Task[];
  current_user_role: EffectiveProjectRole;
  permissions: ProjectPermissions;
  memberships: ProjectMember[];
};
