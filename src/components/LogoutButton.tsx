'use client';

import { useState } from 'react';

// ============================================================================
// LogoutButton
// ----------------------------------------------------------------------------
// Trimite un request la /api/auth/logout și apoi redirecționează utilizatorul
// către pagina de login.
// ============================================================================
export function LogoutButton() {
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);

    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
      });
    } finally {
      // Chiar dacă logout-ul întâmpină o problemă, încercăm să ducem utilizatorul
      // spre login pentru un flow cât mai clar.
      window.location.href = '/login';
    }
  }

  return (
    <button className="secondary-button" type="button" onClick={handleLogout} disabled={busy}>
      {busy ? 'Se deloghează...' : 'Logout'}
    </button>
  );
}
