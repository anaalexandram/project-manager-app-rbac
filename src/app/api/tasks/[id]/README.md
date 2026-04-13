# README pentru `src/app/api/tasks/[id]/`

Acest director conține endpoint-urile pentru un task individual.

## Fișiere

- `route.ts`
  - `PATCH /api/tasks/:id` — modifică task-ul;
  - `DELETE /api/tasks/:id` — șterge task-ul.

## Reguli de acces

Drepturile nu se verifică direct pe task, ci pe proiectul părinte al task-ului.
Asta înseamnă că backend-ul:

1. află `project_id` pentru task;
2. calculează permisiunile user-ului în acel proiect;
3. permite sau blochează operația.
