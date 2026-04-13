import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { LoginForm } from '@/components/LoginForm';
import { getCurrentUserFromCookies } from '@/lib/auth';

// ============================================================================
// Pagina de login.
// ----------------------------------------------------------------------------
// Dacă utilizatorul are deja o sesiune validă, nu are sens să rămână pe această
// pagină, așa că îl trimitem direct în dashboard.
// ==========================================================================
export default async function LoginPage() {
  const currentUser = await getCurrentUserFromCookies();

  if (currentUser) {
    redirect('/');
  }

  return (
    <AuthShell
      eyebrow="Autentificare"
      title="Intră în cont"
      description="Conectează-te pentru a vedea proiectele la care ai acces și pentru a testa rolurile owner, editor, viewer sau admin."
      footerText="Nu ai cont încă?"
      footerLinkHref="/register"
      footerLinkLabel="Creează unul acum"
    >
      <LoginForm />
    </AuthShell>
  );
}
