# README pentru `src/app/api/projects/`

Acest director conține endpoint-ul pentru lista de proiecte și pentru crearea de proiecte noi.

## Fișiere

- `route.ts`
  - `GET /api/projects` — întoarce proiectele vizibile pentru utilizatorul curent;
  - `POST /api/projects` — creează un proiect nou.

## Diferența față de versiunea anterioară

Înainte, un utilizator vedea doar proiectele lui (`user_id = currentUser.id`).
Acum:

- `admin` vede toate proiectele;
- `member` vede proiectele la care are acces prin tabela `project_members` sau pe care le deține ca owner.

La crearea unui proiect nou, creatorul primește automat rolul `owner` în acel proiect.
