-- ============================================================================
-- MIGRAREA 002
-- ----------------------------------------------------------------------------
-- Această migrare adaugă autentificarea simplă user/parolă peste schema existentă.
--
-- Ce face concret:
--   1. Creează tabela app_users.
--   2. Adaugă coloana projects.user_id.
--   3. Creează utilizatorul demo: demo / demo1234
--   4. Atașează proiectele existente utilizatorului demo.
--
-- Observație:
--   Hash-ul parolei demo este deja precomputat și este compatibil cu funcțiile
--   din src/lib/password.ts.
-- ============================================================================

-- Ne asigurăm că extensia pentru UUID-uri este disponibilă.
create extension if not exists pgcrypto;

-- Tabela utilizatorilor aplicației.
create table if not exists public.app_users (
  -- Identificatorul intern al utilizatorului.
  id uuid primary key default gen_random_uuid(),

  -- Username-ul este folosit la login.
  -- În aplicație îl normalizăm la lowercase.
  username text not null,

  -- Parola nu este stocată niciodată în clar.
  -- Aici salvăm doar hash-ul produs în backend.
  password_hash text not null,

  -- Nume afișat în interfață.
  display_name text,

  -- Timestamp util pentru audit minim și debugging.
  created_at timestamptz not null default now()
);

-- Username-ul trebuie să fie unic, indiferent de capitalizare.
create unique index if not exists idx_app_users_username_lower
  on public.app_users ((lower(username)));

create index if not exists idx_app_users_created_at
  on public.app_users(created_at desc);

-- Adăugăm legătura dintre proiect și utilizatorul care deține proiectul.
alter table public.projects
  add column if not exists user_id uuid;

create index if not exists idx_projects_user_id
  on public.projects(user_id);

-- Adăugăm foreign key-ul doar dacă nu există deja.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'projects_user_id_fkey'
  ) then
    alter table public.projects
      add constraint projects_user_id_fkey
      foreign key (user_id)
      references public.app_users(id)
      on delete cascade;
  end if;
end $$;

-- Găsim sau creăm utilizatorul demo, apoi atașăm proiectele existente acestuia.
do $$
declare
  v_demo_id uuid;
begin
  select id
  into v_demo_id
  from public.app_users
  where lower(username) = lower('demo')
  limit 1;

  if v_demo_id is null then
    v_demo_id := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

    insert into public.app_users (id, username, password_hash, display_name)
    values (
      v_demo_id,
      'demo',
      'scrypt$cHJvamVjdC1tYW5hZ2VyLWRlbW8tc2FsdA$lCym2fbG7qBjclGuYYKcoZVu5wjEQYDMSITB2D8EQ1jkMfQ92Q1Wf81KCqH30ThUXWQBDem6tHxr8tmLyaedzw',
      'Utilizator Demo'
    );
  end if;

  update public.projects
  set user_id = v_demo_id
  where user_id is null;
end $$;

-- După popularea datelor existente, facem coloana obligatorie.
alter table public.projects
  alter column user_id set not null;

comment on table public.app_users is 'Utilizatorii aplicației pentru login/register simplu.';
comment on column public.projects.user_id is 'Utilizatorul proprietar al proiectului.';
