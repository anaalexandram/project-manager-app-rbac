# README pentru `src/app/projects/[id]/`

Acest director definește pagina de detaliu pentru un singur proiect.

## Fișiere

- `page.tsx` — citește parametrul `id`, verifică utilizatorul autentificat și trimite datele de bază către `ProjectDetails`.

## Observație

Pagina în sine nu încarcă direct datele proiectului din baza de date.
Ea doar:
- verifică accesul;
- extrage ID-ul din URL;
- pasează informațiile necesare componentei client.
