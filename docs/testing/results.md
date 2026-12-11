# BarberGo — Resultados de Pruebas (reales)

Fecha de ejecución: 10 de diciembre de 2026.
Entorno: Windows, Node.js 24.19.0, PostgreSQL 17 local (`localhost:5432/barbergo`), `next dev` gestionado por Playwright (`webServer`), Stripe sin llaves de prueba configuradas.

Todos los resultados siguientes provienen de ejecuciones reales. No se reporta ningún test como pasado sin haberlo ejecutado.

## 1. Pruebas unitarias — Vitest

Comando: `npm run test`

**Resultado: 2 archivos, 10 pruebas — 10 passed, 0 failed** (~1.7 s).

- `tests/unit/utils.test.ts` (5): `cn`, `slugify`, `formatPrice`, `timeToMinutes`/`minutesToTime`, `getInitials`.
- `tests/unit/validations.test.ts` (5): `registerSchema` válido/inválido, `loginSchema`, `serviceSchema`, `appointmentCreateSchema`.

## 2. Pruebas de integración de API — Playwright (`request`)

Comando: `npx playwright test --project=api`
Archivo: `tests/integration/api.spec.ts`

**Resultado: 16 pruebas — 16 passed, 0 failed** (~22 s).

Cubren los endpoints REST reales contra el servidor en ejecución y la base de datos PostgreSQL:

| Área | Pruebas |
|---|---|
| Autenticación | Registro 201 sin `passwordHash`, email duplicado 409, login incorrecto 401, login válido, `/api/auth/me` sin sesión 401 |
| Descubrimiento | Listado público, filtro por ciudad, detalle by-slug con servicios/barberos, slug inexistente 404 |
| Citas | Flujo completo disponibilidad → reserva 201 `PENDING_PAYMENT` → doble reserva 409 → listado → cancelación → **re-reserva del slot liberado 201**; reserva sin sesión 401; fecha inválida 422 |
| Autorización | Cliente → endpoints admin 403; admin lista usuarios (sin `passwordHash`) y stats; filtro `status` inválido 422; admin sin sesión 401 |

### Defecto real encontrado y corregido por estas pruebas

La primera ejecución detectó un **HTTP 500 al reservar un slot previamente cancelado**. Causa raíz: `Appointment.slotId` tenía restricción `@unique`, por lo que la cita cancelada conservaba el `slotId` y bloqueaba cualquier nueva reserva (Prisma P2002 no controlado). Se aplicó la migración `20261210235149_allow_slot_reuse_after_cancel` (relación uno-a-muchos) y se reforzó `markAppointmentPaymentFailed` para no liberar slots que ya fueron re-agendados. El caso quedó cubierto como prueba de regresión dentro del flujo completo.

## 3. Pruebas end-to-end — Playwright (`chromium`)

Comando: `npx playwright test --project=e2e`

**Resultado: 7 pruebas — 7 passed, 0 failed** (~22 s junto con las de API).

- `tests/e2e/smoke.spec.ts` (6): landing CTA, navegación registro/login, listado de barberías del seed, detalle con servicios, error de login inválido, login con cuenta demo → dashboard.
- `tests/e2e/evidence.spec.ts` (1): captura de evidencias visuales.

## 4. Evidencia visual

Generada por `tests/e2e/evidence.spec.ts` en `docs/testing/evidence/` (capturas reales de la app en ejecución):

- `01-landing.png` — página principal.
- `02-descubrimiento.png` — listado de barberías.
- `03-detalle-barberia.png` — detalle con servicios.
- `04-login.png` / `05-registro.png` — autenticación.
- `06-dashboard-cliente.png` / `07-historial.png` — dashboard de cliente.

## 5. Verificación estática y build

- `npx tsc --noEmit` — sin errores.
- `npm run lint` (ESLint) — sin errores ni warnings.
- `npm run build` (`next build`) — compilación exitosa, todas las rutas generadas.
- `npm run db:seed` — seed ejecutado correctamente con credenciales `SEED_*` de `.env`.

## 6. Cobertura no ejecutada (declarado honestamente)

- **Pago con Stripe:** no ejecutado — no hay llaves de prueba (`STRIPE_SECRET_KEY`) configuradas. El endpoint `/api/payments/checkout` responde 503 `PAYMENT_NOT_CONFIGURED`, comportamiento verificado manualmente. El flujo de pago queda **pendiente** hasta configurar llaves test.
- **Google Maps:** no verificable sin `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`; la UI degrada con gracia (fallback sin mapa).
- **Carga/responsive profunda:** no hay pruebas de performance ni de accesibilidad automatizadas; la suite cubre flujos funcionales.

## 7. Resumen

| Tipo | Ejecutadas | Pasadas | Fallidas | Pendientes |
|---|---|---|---|---|
| Unitarias (Vitest) | 10 | 10 | 0 | — |
| Integración API (Playwright) | 16 | 16 | 0 | — |
| E2E (Playwright) | 7 | 7 | 0 | — |
| Pago Stripe sandbox | — | — | — | Bloqueado: sin llaves |
| **Total automático** | **33** | **33** | **0** | 1 flujo manual |
