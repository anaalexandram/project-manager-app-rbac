import { redirect } from 'next/navigation';
import { ProjectDetails } from '@/components/ProjectDetails';
import { getCurrentUserFromCookies } from '@/lib/auth';

// ============================================================================
// Tipul pentru props-ul paginii dinamice.
// ----------------------------------------------------------------------------
// În App Router, parametrul `[id]` este livrat prin `params`.
// În versiunile recente Next.js, acest obiect poate fi async.
// ============================================================================
type Props = {
  params: Promise<{ id: string }>;
};

// ============================================================================
// Pagina de detaliu a unui proiect.
// ----------------------------------------------------------------------------
// Ca și homepage-ul, această pagină este protejată:
//   - fără sesiune validă => redirect la /login;
//   - cu sesiune validă => randăm componenta interactivă de detaliu.
// ============================================================================
export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const currentUser = await getCurrentUserFromCookies();

  if (!currentUser) {
    redirect('/login');
  }

  return <ProjectDetails projectId={id} currentUser={currentUser} />;
}
