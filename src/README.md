# README pentru `src/`

Acest director conține tot codul aplicației relevant la runtime.

## Subdirectoare

- `app/` — rutele UI și API în stil Next.js App Router.
- `components/` — componente React refolosibile.
- `lib/` — utilitare și logică infrastructurală.
- `types/` — tipuri TypeScript partajate.

## Cum să citești proiectul, în ordinea cea mai clară

1. `types/`
2. `lib/env.ts`
3. `lib/password.ts`
4. `lib/auth.ts`
5. `lib/authorization.ts`
6. `app/api/auth/...`
7. `app/api/projects/...`, `app/api/users/...` și `app/api/tasks/...`
8. `components/...`
9. `app/page.tsx`, `app/login/page.tsx`, `app/register/page.tsx`

## Ideea arhitecturală

Aplicația este organizată astfel:

- **UI-ul** trăiește în `components/` și este randat din `app/.../page.tsx`;
- **API-ul** este tot în proiect, în `app/api/...`;
- **baza de date** este accesată prin `lib/supabaseAdmin.ts`;
- **autentificarea** este gestionată prin `lib/auth.ts` și `lib/password.ts`;
- **autorizarea pe roluri** este gestionată prin `lib/authorization.ts`.
