# README pentru `src/app/api/projects/[id]/`

Acest director conține endpoint-urile pentru un proiect individual.

## Fișiere

- `route.ts`
  - `GET /api/projects/:id` — întoarce proiectul, task-urile, membrii și permisiunile calculate;
  - `PATCH /api/projects/:id` — modifică proiectul dacă utilizatorul are drept de editare;
  - `DELETE /api/projects/:id` — șterge proiectul dacă utilizatorul este `owner` sau `admin`.

## Ideea principală

În această versiune nu mai filtrăm doar pe `projects.user_id`.
În schimb, backend-ul consultă rolul utilizatorului în proiect și calculează explicit ce are voie să facă.
