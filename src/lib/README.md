# README pentru `src/lib/`

Acest director conține utilitare și module de infrastructură folosite atât de frontend-ul server-side, cât și de backend.

## Fișiere importante

- `env.ts` — citește și validează variabilele de mediu obligatorii.
- `supabaseAdmin.ts` — creează clientul Supabase server-side.
- `format.ts` — formatare pentru date, statusuri și roluri afișate în UI.
- `password.ts` — hashing și verificare pentru parole.
- `auth.ts` — sesiune, cookie-uri, citirea utilizatorului curent.
- `authorization.ts` — reguli de acces pe roluri și calcul de permisiuni.

## Cum se împart responsabilitățile

- `auth.ts` răspunde la întrebarea **„cine este utilizatorul?”**
- `authorization.ts` răspunde la întrebarea **„ce are voie să facă utilizatorul?”**

Separarea aceasta păstrează codul clar și ușor de extins.
