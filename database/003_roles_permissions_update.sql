-- ============================================================================
-- MIGRAREA 003
-- ----------------------------------------------------------------------------
-- Această migrare adaugă autorizare pe roluri (RBAC = Role-Based Access Control).
--
-- Ce face concret:
--   1. adaugă rol global în tabela app_users (`admin` / `member`);
--   2. creează tabela project_members pentru drepturi pe proiect;
--   3. creează membership-uri owner pentru proiectele deja existente;
--   4. adaugă utilizatori demo pentru testarea rolurilor;
--   5. atribuie drepturi demo pe proiecte pentru editor și viewer.
--
-- După această migrare:
--   - admin vede toate proiectele și are toate drepturile;
--   - owner are control complet pe proiectul lui;
--   - editor poate modifica proiectul și task-urile;
--   - viewer poate doar vedea proiectul.
-- ============================================================================

create extension if not exists pgcrypto;

-- Adăugăm rolul global al utilizatorului.
alter table public.app_users
  add column if not exists role text;

-- Setăm valorile implicite pentru utilizatorii existenți și viitori.
update public.app_users
set role = 'member'
where role is null;

alter table public.app_users
  alter column role set default 'member';

-- Adăugăm constrângerea de validare doar dacă nu există deja.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'app_users_role_check'
  ) then
    alter table public.app_users
      add constraint app_users_role_check
      check (role in ('admin', 'member'));
  end if;
end $$;

create index if not exists idx_app_users_role
  on public.app_users(role);

-- Tabela care definește membrii fiecărui proiect și rolul lor specific.
create table if not exists public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.app_users(id) on delete cascade,
  role text not null check (role in ('owner', 'editor', 'viewer')),
  created_at timestamptz not null default now(),
  constraint project_members_project_id_user_id_key unique (project_id, user_id)
);

create index if not exists idx_project_members_project_id
  on public.project_members(project_id);

create index if not exists idx_project_members_user_id
  on public.project_members(user_id);

create index if not exists idx_project_members_role
  on public.project_members(role);

-- Backfill pentru owner-ii existenți.
-- Pentru fiecare proiect existent, creatorul tehnic (projects.user_id) primește și
-- un rând explicit în tabela project_members cu rolul owner.
insert into public.project_members (project_id, user_id, role)
select p.id, p.user_id, 'owner'
from public.projects p
where p.user_id is not null
on conflict (project_id, user_id) do update
set role = excluded.role;

-- Utilizatori demo noi pentru testarea rolurilor.
-- Hash-urile parolelor sunt precompute și compatibile cu src/lib/password.ts.
do $$
declare
  v_admin_id uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
  v_editor_id uuid := 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
  v_viewer_id uuid := 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
  v_project_one uuid := '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d001';
  v_project_two uuid := '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d002';
  v_project_three uuid := '1c9171d4-d0a4-4ca1-9f2b-0dfc48a0d003';
begin
  insert into public.app_users (id, username, password_hash, display_name, role)
  values (
    v_admin_id,
    'admin',
    'scrypt$cHJvamVjdC1tYW5hZ2VyLWFkbWluLXNhbHQ$aj0THJMb3p8gUIrfK94oDWLKCOiLEy1h9926mZYXozDvkDtkPHihBLnTpKV4F3EEREWyW48qP8yNVlcGpi7QBQ',
    'Administrator Demo',
    'admin'
  )
  on conflict ((lower(username))) do nothing;

  insert into public.app_users (id, username, password_hash, display_name, role)
  values (
    v_editor_id,
    'editor_demo',
    'scrypt$cHJvamVjdC1tYW5hZ2VyLWVkaXRvci1zYWx0$TJjtd7E-1Rk32Rm07UNuWNjFlLVp8TTm7FHiiI82Ylel2oDP9X_hKO79TqACZbCSXjCtDAZ6Xve9VlWi2uutZQ',
    'Editor Demo',
    'member'
  )
  on conflict ((lower(username))) do nothing;

  insert into public.app_users (id, username, password_hash, display_name, role)
  values (
    v_viewer_id,
    'viewer_demo',
    'scrypt$cHJvamVjdC1tYW5hZ2VyLXZpZXdlci1zYWx0$TrC4Tr_pmzP1KYnO9a-snCSIzIRm_DJ3pS__RmedXFvEXcVY8qPBLJ2Xw25vHqdqMt5wAzyAuNxE7U1iEjWe7w',
    'Viewer Demo',
    'member'
  )
  on conflict ((lower(username))) do nothing;

  -- Editor Demo primește drepturi de editare pe două proiecte.
  insert into public.project_members (project_id, user_id, role)
  values
    (v_project_one, v_editor_id, 'editor'),
    (v_project_three, v_editor_id, 'editor')
  on conflict (project_id, user_id) do update
  set role = excluded.role;

  -- Viewer Demo primește acces read-only pe un proiect.
  insert into public.project_members (project_id, user_id, role)
  values
    (v_project_two, v_viewer_id, 'viewer')
  on conflict (project_id, user_id) do update
  set role = excluded.role;
end $$;

comment on column public.app_users.role is 'Rolul global al utilizatorului în aplicație: admin sau member.';
comment on table public.project_members is 'Asociază utilizatorii la proiecte și definește rolul lor în proiect.';
comment on column public.project_members.role is 'Rolul utilizatorului în proiect: owner, editor sau viewer.';
