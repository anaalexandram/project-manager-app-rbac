# README pentru `src/app/api/projects/[id]/members/[userId]/`

Acest director conține endpoint-urile pentru un membru individual dintr-un proiect.

## Fișiere

- `route.ts`
  - `PATCH /api/projects/:id/members/:userId` — schimbă rolul unui membru;
  - `DELETE /api/projects/:id/members/:userId` — elimină un membru din proiect.

## Reguli importante

- doar `owner` și `admin` au acces;
- owner-ul tehnic al proiectului nu poate fi eliminat și nici retrogradat;
- rolurile permise pentru membrii obișnuiți sunt `editor` și `viewer`.
