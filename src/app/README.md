# README pentru `src/app/`

Acesta este directorul standard pentru **Next.js App Router**.

## Fișiere din acest director

- `globals.css` — stilurile globale ale aplicației.
- `layout.tsx` — layout-ul rădăcină pentru toate paginile.
- `page.tsx` — dashboard-ul principal; cere utilizator autentificat.

## Subdirectoare

- `api/` — backend-ul aplicației.
- `login/` — pagina de autentificare.
- `register/` — pagina de creare cont.
- `projects/` — pagina de detaliu a unui proiect.

## Cum se leagă între ele

- `layout.tsx` definește scheletul HTML și încarcă stilurile.
- `page.tsx` verifică utilizatorul curent și randă `Dashboard`.
- `login/page.tsx` și `register/page.tsx` randază fluxul de autentificare.
- `projects/[id]/page.tsx` verifică sesiunea și randă `ProjectDetails`.
- `api/...` expune toate operațiile backend consumate de interfața client.
