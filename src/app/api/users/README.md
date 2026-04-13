# README pentru `src/app/api/users/`

Acest director conține endpoint-ul care întoarce lista utilizatorilor existenți în aplicație.

## Fișiere

- `route.ts` — expune `GET /api/users`.

## Rol în proiect

Endpoint-ul este folosit de componenta care administrează membrii unui proiect.
De exemplu, owner-ul sau admin-ul poate alege din lista de utilizatori pe cine adaugă în proiect ca `editor` sau `viewer`.
