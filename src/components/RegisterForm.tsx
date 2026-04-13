'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

// ============================================================================
// Starea inițială a formularului de register.
// ============================================================================
const initialState = {
  username: '',
  display_name: '',
  password: '',
  confirmPassword: '',
};

// ============================================================================
// RegisterForm
// ----------------------------------------------------------------------------
// Creează un utilizator nou și, la succes, pornește automat sesiunea.
// ============================================================================
export function RegisterForm() {
  const [form, setForm] = useState(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      // Validare client-side simplă pentru confirmarea parolei.
      if (form.password !== form.confirmPassword) {
        throw new Error('Parolele introduse nu coincid.');
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: form.username,
          display_name: form.display_name,
          password: form.password,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error ?? 'Nu am putut crea contul.');
      }

      // Register-ul autentifică automat utilizatorul.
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
          <h2>Register</h2>
          <p>Creează un cont nou. Username-ul este unic în aplicație.</p>
        </div>

        <Link className="secondary-button" href="/login">
          Am deja cont
        </Link>
      </div>

      <label>
        <span>Username</span>
        <input
          required
          autoComplete="username"
          value={form.username}
          onChange={(event) => setForm((current) => ({ ...current, username: event.target.value }))}
          placeholder="Ex: andrei.pop"
        />
      </label>

      <label>
        <span>Nume afișat</span>
        <input
          value={form.display_name}
          onChange={(event) =>
            setForm((current) => ({ ...current, display_name: event.target.value }))
          }
          placeholder="Ex: Andrei Popescu"
        />
      </label>

      <label>
        <span>Parolă</span>
        <input
          required
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
          placeholder="Minimum 8 caractere"
        />
      </label>

      <label>
        <span>Confirmă parola</span>
        <input
          required
          type="password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={(event) =>
            setForm((current) => ({ ...current, confirmPassword: event.target.value }))
          }
          placeholder="Reintrodu parola"
        />
      </label>

      <div className="form-actions form-grid__full">
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Se creează contul...' : 'Creează cont'}
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
    </form>
  );
}
