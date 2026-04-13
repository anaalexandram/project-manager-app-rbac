'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { ProjectCard } from '@/components/ProjectCard';
import { ProjectForm } from '@/components/ProjectForm';
import { formatAppRole } from '@/lib/format';
import type { AuthenticatedUser } from '@/types/auth';
import type { ProjectListItem } from '@/types/project';

type Props = {
  currentUser: AuthenticatedUser;
};

// ============================================================================
// Dashboard-ul este pagina principală a aplicației.
// ----------------------------------------------------------------------------
// Aici:
//   - încărcăm proiectele vizibile pentru utilizatorul curent;
//   - calculăm statistici;
//   - afișăm formularul de creare;
//   - randăm cardurile proiectelor existente.
//
// Diferența majoră față de versiunea anterioară este că lista proiectelor nu mai
// înseamnă "proiectele mele", ci "proiectele pe care am voie să le văd".
// ============================================================================
export function Dashboard({ currentUser }: Props) {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProjects = useCallback(async () => {
    try {
      setError('');
      const response = await fetch('/api/projects', { cache: 'no-store' });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut încărca proiectele.');
      }

      const data = (await response.json()) as ProjectListItem[];
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const stats = useMemo(() => {
    return {
      total: projects.length,
      active: projects.filter((project) => project.status === 'active').length,
      completed: projects.filter((project) => project.status === 'completed').length,
      tasks: projects.reduce((total, project) => total + project.task_count, 0),
    };
  }, [projects]);

  return (
    <div className="page-shell">
      <AppHeader currentUser={currentUser} />

      <section className="hero">
        <div>
          <p className="eyebrow">Demo full-stack autentificat + autorizare pe roluri</p>
          <h1>Management proiecte</h1>
          <p>
            Ești conectat ca <strong>{formatAppRole(currentUser.role)}</strong>.{' '}
            {currentUser.role === 'admin'
              ? 'Vezi toate proiectele din aplicație și ai control complet asupra lor.'
              : 'Vezi proiectele pe care le deții sau în care ai fost adăugat ca owner, editor sau viewer.'}
          </p>
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span>Total proiecte vizibile</span>
          <strong>{stats.total}</strong>
        </article>
        <article className="stat-card">
          <span>Proiecte active</span>
          <strong>{stats.active}</strong>
        </article>
        <article className="stat-card">
          <span>Finalizate</span>
          <strong>{stats.completed}</strong>
        </article>
        <article className="stat-card">
          <span>Total task-uri</span>
          <strong>{stats.tasks}</strong>
        </article>
      </section>

      <ProjectForm
        defaultOwner={currentUser.display_name || currentUser.username}
        onCreated={loadProjects}
      />

      <section className="panel">
        <div className="panel__header">
          <div>
            <h2>Proiecte vizibile pentru tine</h2>
            <p>
              Admin-ul vede tot, iar utilizatorii obișnuiți văd doar proiectele în care au acces.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={() => void loadProjects()}>
            Reîncarcă
          </button>
        </div>

        {loading ? <p>Se încarcă proiectele...</p> : null}
        {error ? <p className="form-error">{error}</p> : null}

        {!loading && !error && projects.length === 0 ? (
          <p>
            Nu există proiecte vizibile încă. Creează un proiect nou sau cere acces la unul existent.
          </p>
        ) : null}

        <div className="card-grid">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      </section>
    </div>
  );
}
