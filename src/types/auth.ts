// ============================================================================
// Tipuri comune pentru autentificare și autorizare.
// ----------------------------------------------------------------------------
// În versiunea anterioară proiectul avea doar autentificare simplă.
// În această versiune adăugăm și noțiunea de:
//   - rol global de utilizator (admin / member);
//   - rol al utilizatorului într-un proiect (owner / editor / viewer);
//   - permisiuni derivate din rol.
// ============================================================================

// Rolul global al utilizatorului în aplicație.
// ---------------------------------------------------------------------------
// `admin` vede toate proiectele și are toate drepturile.
// `member` este un utilizator normal, ale cărui drepturi depind de proiect.
export type AppUserRole = 'admin' | 'member';

// Rolul utilizatorului într-un proiect.
// ---------------------------------------------------------------------------
// `owner`  = creator / deținător tehnic al proiectului.
// `editor` = poate modifica proiectul și task-urile, dar nu poate șterge
//            proiectul și nu poate administra membrii.
// `viewer` = poate doar vizualiza proiectul.
export type ProjectMembershipRole = 'owner' | 'editor' | 'viewer';

// Rolul efectiv folosit la calculul permisiunilor.
// ---------------------------------------------------------------------------
// Pentru admin păstrăm o valoare distinctă (`admin`) deoarece nu este un simplu
// membru al proiectului, ci un rol global care suprascrie toate restricțiile.
export type EffectiveProjectRole = 'admin' | ProjectMembershipRole;

// Permisiuni calculate server-side.
// ---------------------------------------------------------------------------
// Aceste booleane sunt trimise și în frontend, astfel încât UI-ul să poată
// ascunde / dezactiva controalele pe care user-ul nu are voie să le folosească.
export type ProjectPermissions = {
  canViewProject: boolean;
  canEditProject: boolean;
  canDeleteProject: boolean;
  canManageTasks: boolean;
  canManageMembers: boolean;
};

// Utilizatorul autentificat, așa cum este expus către UI și endpoint-uri.
export type AuthenticatedUser = {
  id: string;
  username: string;
  display_name: string | null;
  created_at: string;
  role: AppUserRole;
};

// Payload-ul minim stocat în sesiunea semnată.
// ---------------------------------------------------------------------------
// Nu salvăm parola, hash-ul parolei sau alte date sensibile în cookie.
// Cookie-ul păstrează strict cât este nevoie pentru a identifica sesiunea.
export type SessionPayload = {
  userId: string;
  username: string;
  displayName: string | null;
  exp: number;
};
