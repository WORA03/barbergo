# BarberGo — Plan de Sprints y Ceremonias

## Sprints

| Sprint | Fechas (planificadas) | Objetivo | Historias | Estado |
|---|---|---|---|---|
| Sprint 0 | 2025-11-03 → 2025-11-14 | Setup: repo, Next.js, Prisma, PostgreSQL, env | — | Completado |
| Sprint 1 | 2025-11-17 → 2025-11-28 | Autenticación y roles | US-01, US-02, US-03 | Completado |
| Sprint 2 | 2025-12-01 → 2025-12-12 | Barbería: CRUD, servicios, horarios, slots | US-07, US-08, US-09 | Completado |
| Sprint 3 | 2025-12-15 → 2026-01-02 | Descubrimiento y citas | US-04, US-05, US-06, US-10, US-11, US-12 | Completado |
| Sprint 4 | 2026-01-05 → 2026-01-16 | Pagos Stripe + dashboards | US-13, US-14, US-15, US-16 | En curso (pendiente llaves Stripe reales) |
| Sprint 5 | 2026-01-19 → 2026-01-30 | Testing, documentación, informe | QA transversal | En curso |

> Las fechas son planificadas para un proyecto académico individual; el trabajo real se concentró en una ventana continua de desarrollo.

## Sprint Planning (ejemplo — Sprint 3)

- **Objetivo:** cliente puede descubrir barberías y reservar una cita.
- **Historias:** US-04, US-05, US-06, US-10, US-11, US-12.
- **Tareas:** servicio `listBarbershops` + haversine; componente de mapa; página de detalle; `createAppointment` transaccional; endpoint de disponibilidad; tests de conflicto.
- **Entregables:** páginas `/barbershops`, `/barbershops/[slug]`, `/book`; API de disponibilidad y citas.
- **Testing:** pruebas de validación, prueba manual de doble reserva (resultado: HTTP 409).
- **Definition of Done:** código en `develop`, `tsc` limpio, `build` exitoso, historia con criterios cumplidos.

## Daily Scrum (formato individual)

Registro resumido de avance diario (ejemplo real del proyecto):

- **D1:** schema Prisma + migración inicial aplicada.
- **D2:** auth (register/login/logout) + sesión firmada + proxy.
- **D3:** servicios de barbería + API CRUD.
- **D4:** slots + disponibilidad + creación transaccional de citas.
- **D5:** Stripe checkout/verify/webhook (implementado; verificación pendiente de llaves).
- **D6:** dashboards de los tres roles.
- **D7:** seed + pruebas unitarias y E2E + documentación.

## Sprint Review

- **Qué se demostró:** registro/login, búsqueda con mapa, detalle, reserva con slot, conflicto rechazado (409), dashboards, admin.
- **Feedback simulado (PO):** priorizar verificación de pago real y evidencia de Stripe; documentar limitaciones de Google Maps sin key.
- **Incremento:** MVP funcional salvo confirmación de pago en vivo.

## Sprint Retrospective

- **Qué funcionó:** arquitectura por servicios, Zod para validación, constraints de BD para integridad.
- **Qué mejorar:** configurar credenciales externas antes del Sprint 4; más cobertura E2E del flujo de pago cuando haya llaves test.
- **Acción:** crear checklist de credenciales (`docs/` + `.env.example`) y ejecutar smoke E2E en cada sprint.

## Ceremonias — calendario

| Ceremonia | Frecuencia | Duración | Participantes |
|---|---|---|---|
| Sprint Planning | Inicio de sprint | 1 h | PO, SM, Dev, QA |
| Daily Scrum | Diaria (en trabajo activo) | 15 min | Dev, QA |
| Sprint Review | Fin de sprint | 30 min | Todos + stakeholders |
| Sprint Retrospective | Fin de sprint | 30 min | Todos |
| Backlog Refinement | Semanal | 45 min | PO, SM, Dev |
