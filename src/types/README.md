# README pentru `src/types/`

Acest director conține tipurile TypeScript partajate între componente și endpoint-uri.

## Fișiere

- `auth.ts` — tipuri pentru autentificare și autorizare:
  - utilizator autentificat;
  - rol global (`admin` / `member`);
  - rol în proiect (`owner` / `editor` / `viewer`);
  - permisiuni calculate.
- `project.ts` — tipuri pentru proiecte, task-uri, membri de proiect și datele returnate de API.

## De ce sunt utile

Folosind tipuri comune:

- reducem greșelile de integrare între frontend și backend;
- vedem mai repede ce structură are un răspuns JSON;
- păstrăm documentată forma datelor chiar în cod.
