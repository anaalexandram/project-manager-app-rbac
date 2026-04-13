// ============================================================================
// Dicționare pentru traducerea valorilor interne în etichete prietenoase UI.
// ============================================================================
const projectStatusMap: Record<string, string> = {
  planned: 'Planificat',
  active: 'Activ',
  on_hold: 'În așteptare',
  completed: 'Finalizat',
};

const taskStatusMap: Record<string, string> = {
  todo: 'De făcut',
  doing: 'În lucru',
  done: 'Gata',
};

const appRoleMap: Record<string, string> = {
  admin: 'Administrator',
  member: 'Utilizator',
};

const projectRoleMap: Record<string, string> = {
  admin: 'Admin global',
  owner: 'Owner',
  editor: 'Editor',
  viewer: 'Viewer',
};

// Transformă un status intern de proiect într-o valoare afișabilă.
export function formatProjectStatus(status: string) {
  return projectStatusMap[status] ?? status;
}

// Transformă un status intern de task într-o valoare afișabilă.
export function formatTaskStatus(status: string) {
  return taskStatusMap[status] ?? status;
}

// Etichetă pentru rolul global de utilizator.
export function formatAppRole(role: string) {
  return appRoleMap[role] ?? role;
}

// Etichetă pentru rolul utilizatorului în proiect.
export function formatProjectAccessRole(role: string) {
  return projectRoleMap[role] ?? role;
}

// Formatează o dată pentru afișare în limba română.
// Dacă valoarea este null sau invalidă, returnează un fallback rezonabil.
export function formatDate(value: string | null) {
  if (!value) return '—';

  try {
    return new Intl.DateTimeFormat('ro-RO', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(new Date(value));
  } catch {
    return value;
  }
}
