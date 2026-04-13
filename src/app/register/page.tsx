import { redirect } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { RegisterForm } from '@/components/RegisterForm';
import { getCurrentUserFromCookies } from '@/lib/auth';

// ============================================================================
// Pagina de register.
// ----------------------------------------------------------------------------
// Logica este aproape identică cu pagina de login:
//   - dacă utilizatorul este deja logat, îl redirecționăm spre dashboard;
//   - altfel, afișăm formularul de creare cont.
// ============================================================================
export default async function RegisterPage() {
  const currentUser = await getCurrentUserFromCookies();

  if (currentUser) {
    redirect('/');
  }

  return (
    <AuthShell
      eyebrow="Cont nou"
      title="Creează-ți un cont"
      description="Înregistrează-te cu username și parolă. Conturile noi sunt create cu rol global de utilizator obișnuit și pot primi apoi acces pe proiecte."
      footerText="Ai deja cont?"
      footerLinkHref="/login"
      footerLinkLabel="Autentifică-te"
    >
      <RegisterForm />
    </AuthShell>
  );
}
