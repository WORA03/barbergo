# BarberGo — Casos de Prueba Principales

## TC-001 — Registro válido (RF-001 / US-01)
- **Precondiciones:** ninguna.
- **Datos:** name="Nuevo Cliente", email único, password ≥8.
- **Pasos:** POST `/api/auth/register` con JSON válido.
- **Esperado:** 201 + cookie de sesión; usuario en BD con `passwordHash` bcrypt.
- **Estado:** Pass (verificado en flujo E2E y manual).

## TC-002 — Registro con email inválido (RF-001)
- **Pasos:** POST con `email="no-es-email"`.
- **Esperado:** 422 con errores por campo.
- **Estado:** Pass (cubierto por `validations.test.ts`).

## TC-003 — Login con credenciales incorrectas (RF-002)
- **Pasos:** POST `/api/auth/login` con password erróneo.
- **Esperado:** 401 + mensaje "Correo o contraseña incorrectos".
- **Estado:** Pass (E2E `smoke.spec.ts` + curl).

## TC-004 — Acceso sin sesión a ruta protegida (RF-002)
- **Pasos:** GET `/dashboard/customer` sin cookie.
- **Esperado:** redirect a `/login`.
- **Estado:** Pass (proxy + `requireUser`).

## TC-005 — Endpoint protegido sin sesión (RF-002)
- **Pasos:** GET `/api/auth/me` sin cookie.
- **Esperado:** 401.
- **Estado:** Pass (curl).

## TC-006 — Búsqueda por radio (RF-004)
- **Pasos:** GET `/api/barbershops?lat=18.47&lng=-69.89&radiusKm=10`.
- **Esperado:** lista ordenada por distancia, solo activas.
- **Estado:** Pass (curl devolvió 3 barberías del seed).

## TC-007 — Detalle público por slug (RF-006)
- **Pasos:** GET `/api/barbershops/by-slug/el-trono`.
- **Esperado:** 200 con servicios, barberos, horarios.
- **Estado:** Pass.

## TC-008 — Reserva válida (RF-009)
- **Pasos:** login cliente → disponibilidad → POST `/api/appointments` con slot AVAILABLE.
- **Esperado:** 201, appointment `PENDING_PAYMENT`, payment `PENDING`, slot → BOOKED.
- **Estado:** Pass (verificado: cita `cmxgjp8yd...` creada).

## TC-009 — Doble reserva (RF-010)
- **Pasos:** repetir POST `/api/appointments` con el mismo slot.
- **Esperado:** 409 "El horario seleccionado ya no está disponible."
- **Estado:** Pass (verificado en vivo).

## TC-010 — Checkout sin Stripe configurado (RF-013)
- **Pasos:** POST `/api/payments/checkout` sin llaves Stripe.
- **Esperado:** 503 controlado "proveedor de pagos no configurado".
- **Estado:** Pass (verificado). Con llaves test: pendiente de ejecución real.

## TC-011 — Cancelación (RF-011)
- **Pasos:** POST `/api/appointments/[id]/cancel` dentro de la política.
- **Esperado:** status CANCELLED, slot liberado, reason registrado.
- **Estado:** Pendiente de ejecución en video final (implementado en código).

## TC-012 — Panel admin (RF-015)
- **Pasos:** login `admin@barbergo.test` → `/dashboard/admin`.
- **Esperado:** estadísticas, tablas de usuarios/barberías/citas.
- **Estado:** Implementado; verificación visual en demo.

## TC-013 — Reserva E2E completa
- **Pasos:** Playwright: landing → login → buscar → detalle → reservar → pago.
- **Esperado:** flujo completo sin errores.
- **Estado:** Parcial — los pasos hasta login están automatizados (6/6 pass); reserva+pago E2E pendiente de llaves Stripe para automatizar el tramo de pago.
