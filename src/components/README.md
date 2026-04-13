# README pentru `src/components/`

Acest director conține componentele React folosite în interfața aplicației.

## Componente importante

- `Dashboard.tsx` — pagina principală pentru utilizatorul autentificat.
- `ProjectCard.tsx` — card compact pentru proiectele listate în dashboard.
- `ProjectDetails.tsx` — pagina de detaliu a unui proiect.
- `ProjectMembersPanel.tsx` — afișează și administrează membrii proiectului.
- `ProjectForm.tsx` — formular pentru crearea unui proiect.
- `TaskForm.tsx` — formular pentru crearea unui task.
- `TaskItem.tsx` — afișarea și administrarea unui task.
- `AppHeader.tsx` — header comun pentru zonele autentificate.
- `LoginForm.tsx`, `RegisterForm.tsx`, `AuthShell.tsx`, `LogoutButton.tsx` — componente pentru autentificare.
- `StatusBadge.tsx` — etichete vizuale pentru statusuri.

## Observație importantă

În această versiune, anumite componente afișează sau ascund acțiuni în funcție de permisiunile calculate pe server.
De exemplu:

- viewer vede proiectul și task-urile, dar nu poate edita;
- editor poate modifica proiectul și task-urile;
- owner și admin pot administra inclusiv membrii proiectului.
