import { redirect } from 'next/navigation';
import { Dashboard } from '@/components/Dashboard';
import { getCurrentUserFromCookies } from '@/lib/auth';

// ============================================================================
// Pagina principală a aplicației.
// ----------------------------------------------------------------------------
// În versiunea cu autentificare, pagina principală nu mai este publică.
// Ea:
//   1. încearcă să citească utilizatorul curent din cookie;
//   2. dacă nu găsește o sesiune validă, redirecționează la /login;
//   3. dacă utilizatorul există, randă dashboard-ul.
// ============================================================================
export default async function HomePage() {
  const currentUser = await getCurrentUserFromCookies();

  if (!currentUser) {
    redirect('/login');
  }

  return <Dashboard currentUser={currentUser} />;
}
