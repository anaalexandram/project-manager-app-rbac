# README pentru `src/app/api/auth/me/`

Acest director conține endpoint-ul care întoarce utilizatorul curent.

## Fișiere

- `route.ts` — expune `GET /api/auth/me`.

## Ce întoarce

Dacă sesiunea este validă, endpoint-ul întoarce datele publice ale utilizatorului, inclusiv rolul global (`admin` sau `member`).
