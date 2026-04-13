# README pentru `src/app/api/`

Acest director conține endpoint-urile backend ale aplicației, implementate ca **Route Handlers** Next.js.

## Ce s-a schimbat în versiunea aceasta

Pe lângă autentificarea simplă user/parolă, backend-ul suportă acum și **autorizare pe roluri**:

- rol global de utilizator:
  - `admin`
  - `member`
- rol pe proiect:
  - `owner`
  - `editor`
  - `viewer`

## Subdirectoare

- `auth/` — login, register, logout și citirea utilizatorului curent.
- `projects/` — operații pe proiecte și pe membrii proiectelor.
- `tasks/` — operații pe task-uri existente.
- `users/` — listă de utilizatori pentru UI-ul de partajare a proiectelor.

## Observații importante

- Fiecare fișier `route.ts` expune una sau mai multe metode HTTP.
- Endpoint-urile pentru proiecte și task-uri cer utilizator autentificat.
- Logica de sesiune și cookie-uri este concentrată în `src/lib/auth.ts`.
- Logica de autorizare și calcul al permisiunilor este concentrată în `src/lib/authorization.ts`.
- Toate endpoint-urile folosesc clientul Supabase din `src/lib/supabaseAdmin.ts`.
