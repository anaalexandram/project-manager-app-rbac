# README pentru `src/app/api/tasks/`

Acest director conține endpoint-urile pentru operații directe pe task-uri existente.

## Conținut

- `[id]/` — update și delete pentru un task anume.

## Observație

Fiind o rută pe task individual, handler-ul trebuie să verifice indirect proprietatea
prin proiectul părinte al task-ului.
