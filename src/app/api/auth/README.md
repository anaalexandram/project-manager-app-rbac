# README pentru `src/app/api/auth/`

Acest director grupează endpoint-urile de autentificare.

## Subdirectoare

- `login/` — autentifică utilizatorul existent.
- `register/` — creează utilizator și pornește sesiunea.
- `logout/` — închide sesiunea curentă.
- `me/` — întoarce utilizatorul curent, dacă există o sesiune validă.

## De ce este utilă această grupare

Ținem separat endpoint-urile de auth față de cele de business (`projects`, `tasks`)
pentru a separa clar:

- cine este utilizatorul;
- ce date poate accesa.
