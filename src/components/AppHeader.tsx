import Link from 'next/link';
import { LogoutButton } from '@/components/LogoutButton';
import { formatAppRole } from '@/lib/format';
import type { AuthenticatedUser } from '@/types/auth';

// ============================================================================
// Header-ul comun al zonelor autentificate.
// ----------------------------------------------------------------------------
// În această versiune afișăm și rolul global al utilizatorului pentru ca
// diferența dintre admin și utilizator normal să fie vizibilă imediat în UI.
// ==========================================================================
type Props = {
  currentUser: AuthenticatedUser;
};

export function AppHeader({ currentUser }: Props) {
  const displayName = currentUser.display_name || currentUser.username;

  return (
    <header className="app-header panel">
      <div className="app-header__left">
        <Link href="/">
          <p className="eyebrow">Project Manager</p>
          <h2>Dashboard proiecte</h2>
        </Link>
      </div>

      <div className="app-header__right">
        <div className="app-header__user">
          <span>Conectat ca</span>
          <strong>{displayName}</strong>
          <small>@{currentUser.username}</small>
          <span className={`role-pill role-pill--${currentUser.role}`}>
            {formatAppRole(currentUser.role)}
          </span>
        </div>

        <LogoutButton />
      </div>
    </header>
  );
}
