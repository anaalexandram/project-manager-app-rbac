# README pentru `src/app/api/projects/[id]/tasks/`

Acest director conține endpoint-ul pentru crearea task-urilor într-un proiect.

## Fișiere

- `route.ts`
  - `POST /api/projects/:id/tasks` — creează un task nou.

## Reguli de acces

Pot crea task-uri doar:

- `admin`
- `owner`
- `editor`

Utilizatorul cu rol `viewer` poate vedea task-urile, dar nu poate adăuga altele noi.
