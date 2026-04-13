# Project Manager Demo + autentificare + roluri

Aplicație web full-stack pentru management de proiecte, construită astfel încât să fie:

- ușor de înțeles și extins;
- simplu de rulat local;
- foarte ușor de deploy-at pe **Vercel** + **Supabase**;
- bine comentată, astfel încât codul să poată fi citit ca material de învățare.

## Stack tehnic

- **Frontend:** Next.js App Router + React + TypeScript
- **Backend:** Next.js Route Handlers (`/api/...`)
- **Baza de date:** Supabase Postgres
- **Autentificare:** user/parolă, implementată server-side în aplicație
- **Autorizare:** roluri globale și roluri pe proiect
- **Hosting recomandat:** Vercel (frontend + backend) + Supabase (database)

## Ce s-a adăugat în această versiune

Față de versiunea anterioară, proiectul suportă acum:

- rol global de utilizator:
  - `admin`
  - `member`
- roluri în proiect:
  - `owner`
  - `editor`
  - `viewer`
- un admin care vede toate proiectele și are toate drepturile;
- partajarea proiectelor cu alți utilizatori;
- administrarea membrilor unui proiect din UI;
- restricții clare pentru task-uri și modificarea proiectelor;
- migrare nouă pentru baza de date:
  - `database/003_roles_permissions_update.sql`

## Modelul de drepturi

### Rol global

- `admin`
  - vede toate proiectele;
  - poate modifica și șterge orice proiect;
  - poate administra membrii oricărui proiect.
- `member`
  - vede doar proiectele la care are acces.

### Rol în proiect

- `owner`
  - control complet pe proiect;
  - poate șterge proiectul;
  - poate administra membrii.
- `editor`
  - poate modifica proiectul și task-urile;
  - nu poate șterge proiectul;
  - nu poate administra membrii.
- `viewer`
  - poate doar vizualiza proiectul și task-urile.

## Cum funcționează autentificarea și autorizarea

1. Utilizatorul se loghează sau se înregistrează.
2. Backend-ul creează / verifică utilizatorul și emite un cookie de sesiune semnat.
3. La fiecare request protejat:
   - `src/lib/auth.ts` identifică utilizatorul curent;
   - `src/lib/authorization.ts` calculează drepturile lui pentru proiectul cerut.
4. Endpoint-ul decide dacă operația este permisă.
5. Frontend-ul primește și permisiunile calculate pentru a ascunde controalele nepermise.

## Structura principală

```text
.
├── README.md
├── .env.example
├── package.json
├── next.config.ts
├── tsconfig.json
├── database/
│   ├── README.md
│   ├── 001_init.sql
│   ├── 002_auth_update.sql
│   └── 003_roles_permissions_update.sql
└── src/
    ├── README.md
    ├── app/
    ├── components/
    ├── lib/
    └── types/
```

## Pași de instalare locală

### 1) Creează proiectul Supabase

Creezi un proiect nou în Supabase și aștepți să fie provisionat.

### 2) Rulează migrările, în ordine

În **SQL Editor** din Supabase rulezi:

1. `database/001_init.sql`
2. `database/002_auth_update.sql`
3. `database/003_roles_permissions_update.sql`

### 3) Configurează variabilele de mediu

Copiază `.env.example` în `.env.local`.

Exemplu:

```bash
cp .env.example .env.local
```

Completează valorile reale:

```env
SUPABASE_URL=https://PROIECTUL-TAU.supabase.co
SUPABASE_SERVICE_ROLE_KEY=CHEIA_TA_SERVER_SIDE
SESSION_SECRET=O_VALOARE_LUNGA_SI_RANDOM
```

### 4) Rulează aplicația local

```bash
npm install
npm run dev
```

Apoi deschizi:

```text
http://localhost:3000
```

## Deploy pe Vercel

1. pui proiectul pe GitHub;
2. în Vercel: **Add New → Project**;
3. imporți repository-ul;
4. adaugi environment variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SESSION_SECRET`
5. rulezi deploy-ul.

## Conturi demo după rularea tuturor migrărilor

- `demo` / `demo1234`
- `admin` / `admin1234`
- `editor_demo` / `editor1234`
- `viewer_demo` / `viewer1234`

## Endpoint-uri importante

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`

### Proiecte

- `GET /api/projects`
- `POST /api/projects`
- `GET /api/projects/:id`
- `PATCH /api/projects/:id`
- `DELETE /api/projects/:id`

### Membri de proiect

- `GET /api/projects/:id/members`
- `POST /api/projects/:id/members`
- `PATCH /api/projects/:id/members/:userId`
- `DELETE /api/projects/:id/members/:userId`

### Utilizatori

- `GET /api/users`

### Task-uri

- `POST /api/projects/:id/tasks`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Observație importantă despre securitate

Aceasta este o soluție didactică și modernă pentru un proiect mic sau demo:

- parolele sunt hash-uite;
- sesiunile sunt semnate;
- cookie-urile sunt `httpOnly`;
- permisiunile sunt verificate explicit în backend.

Pentru producție serioasă, ai putea evolua în viitor către:

- resetare parolă;
- rate limiting;
- email verification;
- audit logs;
- RLS în Supabase sau Supabase Auth nativ.
