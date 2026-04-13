# README pentru `src/app/api/projects/[id]/members/`

Acest director conține endpoint-urile pentru lista membrilor unui proiect și pentru adăugarea lor.

## Fișiere

- `route.ts`
  - `GET /api/projects/:id/members` — citește membrii proiectului;
  - `POST /api/projects/:id/members` — adaugă sau actualizează un membru.

## Reguli importante

- proiectul trebuie să fie vizibil pentru utilizatorul curent;
- doar `owner` și `admin` pot administra membrii;
- rolul `owner` nu este acordat prin acest endpoint, ci este setat automat pentru creatorul proiectului.
