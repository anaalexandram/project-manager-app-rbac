import Link from 'next/link';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatProjectAccessRole } from '@/lib/format';
import type { ProjectListItem } from '@/types/project';

// ============================================================================
// Card compact pentru afișarea unui proiect în lista principală.
// ----------------------------------------------------------------------------
// În varianta RBAC, cardul afișează și rolul utilizatorului curent în proiect,
// pentru a fi clar de ce un proiect este doar vizibil sau complet editabil.
// ============================================================================
type Props = {
  project: ProjectListItem;
};

export function ProjectCard({ project }: Props) {
  return (
    <article className="card">
      <div className="card__header">
        <div>
          <h3>{project.name}</h3>
          <p>{project.description || 'Fără descriere.'}</p>
        </div>

        <StatusBadge value={project.status} kind="project" />
      </div>

      <dl className="meta-grid meta-grid--wide">
        <div>
          <dt>Owner</dt>
          <dd>{project.owner || '—'}</dd>
        </div>
        <div>
          <dt>Deadline</dt>
          <dd>{formatDate(project.due_date)}</dd>
        </div>
        <div>
          <dt>Task-uri</dt>
          <dd>{project.task_count}</dd>
        </div>
        <div>
          <dt>Rolul tău</dt>
          <dd>
            <span className={`role-pill role-pill--${project.current_user_role}`}>
              {formatProjectAccessRole(project.current_user_role)}
            </span>
          </dd>
        </div>
      </dl>

      <div className="card__footer card__footer--stacked">
        <small className="muted-text">
          {project.permissions.canEditProject
            ? 'Ai drepturi de modificare în acest proiect.'
            : 'Ai acces doar de vizualizare în acest proiect.'}
        </small>

        <Link className="secondary-button" href={`/projects/${project.id}`}>
          Deschide proiectul
        </Link>
      </div>
    </article>
  );
}
