'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

// ============================================================================
// Starea inițială a formularului de login.
// ============================================================================
const initialState = {
  username: '',
  password: '',
};

// ============================================================================
// LoginForm
// ----------------------------------------------------------------------------
// Componentă client care trimite datele la /api/auth/login și, la succes,
// redirecționează utilizatorul spre dashboard.
// ============================================================================
export function LoginForm() {
  const [form, setForm] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut face autentificarea.');
      }

      // Redirecționare simplă după login reușit.
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div className="panel__header auth-panel__header">
        <div>
          <h2>Login</h2>
          <p>Folosește username-ul și parola pentru a intra în aplicație.</p>
        </div>

        <Link className="secondary-button" href="/register">
          Creează cont
        </Link>
      </div>

      <label className="form-grid__full">
        <span>Username</span>
        <input
          required
          autoComplete="username"
          value={form.username}
          onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
          placeholder="Ex: demo"
        />
      </label>

      <label className="form-grid__full">
        <span>Parolă</span>
        <input
          required
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          placeholder="Parola ta"
        />
      </label>

      <div className="form-actions form-grid__full">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Se autentifică...' : 'Login'}
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
