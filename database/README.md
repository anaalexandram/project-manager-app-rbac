# README pentru `database/`

Acest director conține scripturile SQL folosite pentru inițializarea și evoluția bazei de date.

## Fișiere

- `README.md` — explicațiile pentru migrații și ordinea în care trebuie rulate.
- `001_init.sql` — schema inițială a aplicației:
  - tabelele `projects` și `tasks`;
  - index-uri;
  - date demo pentru test.
- `002_auth_update.sql` — adaugă autentificarea simplă user/parolă:
  - creează tabela `app_users`;
  - adaugă `projects.user_id`;
  - creează utilizatorul demo `demo / demo1234`.
- `003_roles_permissions_update.sql` — adaugă autorizare pe roluri:
  - rol global `admin` / `member`;
  - tabela `project_members`;
  - membership-uri pentru owner;
  - utilizatori demo pentru `admin`, `editor` și `viewer`.

## Ordinea de rulare

Rulează scripturile în această ordine:

1. `001_init.sql`
2. `002_auth_update.sql`
3. `003_roles_permissions_update.sql`

## Conturi demo după toate migrările

- `demo` / `demo1234`
  - owner pentru proiectele demo existente
- `admin` / `admin1234`
  - admin global
- `editor_demo` / `editor1234`
  - editor pe proiecte demo selectate
- `viewer_demo` / `viewer1234`
  - viewer pe un proiect demo

## De ce există mai multe migrări

Structura în mai multe migrări arată clar evoluția aplicației:

- baza de date inițială;
- adăugarea autentificării;
- adăugarea autorizării pe roluri și a drepturilor pe proiect.
