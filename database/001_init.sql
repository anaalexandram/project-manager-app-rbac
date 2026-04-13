-- ============================================================================
-- MIGRAREA 001
-- ----------------------------------------------------------------------------
-- Aceasta este schema inițială a aplicației:
--   - creează tabelele projects și tasks;
--   - inserează date demo;
--   - nu conține încă autentificare.
--
-- Autentificarea este adăugată ulterior prin:
--   - 002_auth_update.sql
-- ============================================================================

-- Activăm extensia pgcrypto pentru a putea genera UUID-uri prin gen_random_uuid().
-- În Supabase / Postgres aceasta este o alegere foarte comună pentru chei primare.
create extension if not exists pgcrypto;

-- Pentru o migrare demo simplă, ștergem mai întâi tabelele dacă există deja.
-- Ordinea contează: tasks depinde de projects prin foreign key, deci tasks trebuie șters primul.
drop table if exists public.tasks;
drop table if exists public.projects;

-- Tabelul principal al aplicației.
-- Un proiect poate avea mai multe task-uri asociate.
create table public.projects (
  -- Identificator unic al proiectului.
  id uuid primary key default gen_random_uuid(),

  -- Numele proiectului este obligatoriu deoarece apare în listă și în pagina de detalii.
  name text not null,

  -- Descriere opțională pentru context suplimentar.
  description text,

  -- Statusul este limitat la un set controlat de valori.
  -- Acest lucru simplifică atât validarea din backend, cât și afișarea în frontend.
  status text not null default 'planned' check (status in ('planned', 'active', 'on_hold', 'completed')),

  -- Owner-ul este persoana responsabilă de proiect.
  -- În această aplicație owner-ul este un câmp de business, separat de contul de autentificare.
  owner text,

  -- Data limită este opțională.
  due_date date,

  -- Timestamp-ul de creare ne ajută la ordonarea în dashboard.
  created_at timestamptz not null default now()
);

-- Tabelul de task-uri.
-- Fiecare task aparține exact unui proiect.
create table public.tasks (
  -- Identificator unic al task-ului.
  id uuid primary key default gen_random_uuid(),

  -- Legătura cu proiectul părinte.
  -- `on delete cascade` înseamnă că dacă ștergem proiectul, dispar automat și task-urile lui.
  project_id uuid not null references public.projects(id) on delete cascade,

  -- Titlul task-ului este obligatoriu.
  title text not null,

  -- Descriere scurtă sau detalii tehnice / funcționale.
  details text,

  -- Statusul task-ului este controlat printr-un check constraint.
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),

  -- Persoana responsabilă de execuție.
  assignee text,

  -- Data de creare este utilă la sortare și debug.
  created_at timestamptz not null default now()
);

-- Indecși simpli pentru interogările uzuale din aplicație.
create index idx_projects_status on public.projects(status);
create index idx_tasks_project_id on public.tasks(project_id);
create index idx_tasks_status on public.tasks(status);

-- Inserăm câteva proiecte demo astfel încât aplicația să poată fi testată imediat după deploy.
-- Acestea vor fi atașate ulterior utilizatorului demo în migrarea 002.
insert into public.projects (id, name, description, status, owner, due_date)
values
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d001',
    'Platformă internă pentru HR',
    'Portal pentru cereri de concediu, onboarding și documente interne.',
    'active',
    'Ioana',
    current_date + 14
  ),
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d002',
    'Website agenție',
    'Refacerea site-ului de prezentare cu landing pages noi.',
    'planned',
    'Andrei',
    current_date + 30
  ),
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d003',
    'Aplicație mobilă MVP',
    'Definire scope și livrare MVP pentru pilotul inițial.',
    'on_hold',
    'Maria',
    current_date + 45
  );

-- Inserăm și task-uri demo pentru ca pagina de detalii a unui proiect să fie populată.
insert into public.tasks (project_id, title, details, status, assignee)
values
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d001',
    'Model bazei de date',
    'Definire tabele pentru utilizatori, cereri și aprobări.',
    'done',
    'Vlad'
  ),
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d001',
    'Ecran listă cereri',
    'Implementare listă cu filtre și statusuri.',
    'doing',
    'Diana'
  ),
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d002',
    'Structură homepage',
    'Wireframe + secțiuni finale pentru homepage.',
    'todo',
    'Alex'
  ),
  (
    '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d003',
    'Workshop cerințe MVP',
    'Clarificare fluxuri critice și prioritizare backlog.',
    'todo',
    'Bianca'
  );
