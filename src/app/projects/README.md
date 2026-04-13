# README pentru `src/app/projects/`

Acest director conține rutele UI pentru paginile individuale ale proiectelor.

## Conținut

- `[id]/` — segment dinamic pentru un proiect anume.

## Cum funcționează

Când utilizatorul accesează `/projects/<id>`, Next.js caută fișierul
`src/app/projects/[id]/page.tsx`, extrage parametrul `id`, verifică sesiunea
și randă componenta de detaliu pentru proiectul respectiv.
