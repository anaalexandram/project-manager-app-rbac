'use client';

import { useEffect, useMemo, useState } from 'react';
import { formatAppRole, formatProjectAccessRole } from '@/lib/format';
import type { ProjectMember, UserSummary } from '@/types/project';

type Props = {
  projectId: string;
  memberships: ProjectMember[];
  canManageMembers: boolean;
  onChanged: () => Promise<void> | void;
};

// ============================================================================
// Panoul de membri ai proiectului.
// ----------------------------------------------------------------------------
// Responsabilități:
//   - afișează lista membrilor existenți;
//   - încarcă utilizatorii existenți pentru dropdown;
//   - permite owner-ului sau admin-ului să adauge / modifice / elimine membri.
// ============================================================================
export function ProjectMembersPanel({
  projectId,
  memberships,
  canManageMembers,
  onChanged,
}: Props) {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [selectedRole, setSelectedRole] = useState<'editor' | 'viewer'>('viewer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Încarcăm lista tuturor utilizatorilor doar dacă user-ul curent poate gestiona
  // membrii proiectului. Astfel evităm request-uri inutile pentru viewer/editor.
  useEffect(() => {
    if (!canManageMembers) return;

    let active = true;

    async function loadUsers() {
      try {
        const response = await fetch('/api/users', { cache: 'no-store' });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          throw new Error(payload.error ?? 'Nu am putut încărca utilizatorii.');
        }

        const data = (await response.json()) as UserSummary[];

        if (active) {
          setUsers(data);
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'A apărut o eroare.');
        }
      }
    }

    void loadUsers();

    return () => {
      active = false;
    };
  }, [canManageMembers]);

  // Calculăm user-ii care nu sunt încă membri expliciți ai proiectului.
  // Owner-ul există deja în memberships cu rol owner, deci este exclus automat.
  const availableUsers = useMemo(() => {
    const existingIds = new Set(memberships.map((membership) => membership.user_id));
    return users.filter((user) => !existingIds.has(user.id));
  }, [memberships, users]);

  async function addMember() {
    if (!selectedUserId) {
      setError('Alege un utilizator pe care vrei să îl adaugi în proiect.');
      return;
    }

    setBusy(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/members`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: selectedUserId,
          role: selectedRole,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut adăuga membrul în proiect.');
      }

      setSelectedUserId('');
      setSelectedRole('viewer');
      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare.');
    } finally {
      setBusy(false);
    }
  }

  async function updateMemberRole(userId: string, role: 'editor' | 'viewer') {
    setBusy(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/members/${userId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut actualiza rolul membrului.');
      }

      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare.');
    } finally {
      setBusy(false);
    }
  }

  async function removeMember(userId: string, username: string) {
    const confirmed = window.confirm(`Elimini utilizatorul @${username} din proiect?`);
    if (!confirmed) return;

    setBusy(true);
    setError('');

    try {
      const response = await fetch(`/api/projects/${projectId}/members/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut elimina membrul din proiect.');
      }

      await onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <h2>Membrii proiectului</h2>
          <p>
            Owner-ul și admin-ul pot partaja proiectul cu alți utilizatori și le pot seta rolul.
          </p>
        </div>
      </div>

      <div className="members-list">
        {memberships.map((membership) => (
          <article key={membership.user_id} className="member-card">
            <div>
              <strong>{membership.user.display_name || membership.user.username}</strong>
              <p className="muted-text">@{membership.user.username}</p>
            </div>

            <div className="member-card__meta">
              <span className={`role-pill role-pill--${membership.user.role}`}>
                {formatAppRole(membership.user.role)}
              </span>
              <span className={`role-pill role-pill--${membership.role}`}>
                {formatProjectAccessRole(membership.role)}
              </span>
            </div>

            {canManageMembers && membership.role !== 'owner' ? (
              <div className="member-card__actions">
                <select
                  value={membership.role}
                  disabled={busy}
                  onChange={(event) =>
                    void updateMemberRole(membership.user_id, event.target.value as 'editor' | 'viewer')
                  }
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>

                <button
                  className="danger-button"
                  type="button"
                  disabled={busy}
                  onClick={() => void removeMember(membership.user_id, membership.user.username)}
                >
                  Elimină
                </button>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      {canManageMembers ? (
        <div className="member-add-box">
          <h3>Adaugă membru nou</h3>
          {availableUsers.length === 0 ? (
            <p className="muted-text">Toți utilizatorii existenți sunt deja membri ai proiectului.</p>
          ) : (
            <div className="form-grid">
              <label>
                <span>Utilizator</span>
                <select
                  value={selectedUserId}
                  disabled={busy}
                  onChange={(event) => setSelectedUserId(event.target.value)}
                >
                  <option value="">Alege un utilizator</option>
                  {availableUsers.map((user) => (
                    <option key={user.id} value={user.id}>
                      {(user.display_name || user.username) + ` (@${user.username})`}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span>Rol în proiect</span>
                <select
                  value={selectedRole}
                  disabled={busy}
                  onChange={(event) => setSelectedRole(event.target.value as 'editor' | 'viewer')}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                </select>
              </label>

              <div className="form-actions form-grid__full">
                <button type="button" disabled={busy || !selectedUserId} onClick={() => void addMember()}>
                  {busy ? 'Se salvează...' : 'Adaugă în proiect'}
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="muted-text">Ai acces la lista membrilor, dar nu și dreptul de a o modifica.</p>
      )}

      {error ? <p className="form-error">{error}</p> : null}
    </section>
  );
}
