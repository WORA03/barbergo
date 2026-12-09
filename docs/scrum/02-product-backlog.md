# BarberGo — Product Backlog

Leyenda de estado: `Hecho` = implementado y verificado; `Pendiente` = fuera del release actual.

## Épica E1 — Autenticación y gestión de usuarios

### US-01 — Registro de cliente
- **Como** visitante, **quiero** crear una cuenta con nombre, email, teléfono y contraseña, **para** reservar citas.
- **Criterios de aceptación:** validación Zod en servidor, contraseña hasheada con bcrypt, sesión creada, errores claros por campo.
- **Prioridad:** Alta · **Puntos:** 3 · **Depende de:** — · **Estado:** Hecho

### US-02 — Inicio/cierre de sesión y rutas protegidas
- **Como** usuario registrado, **quiero** iniciar y cerrar sesión, **para** acceder a mi dashboard de forma segura.
- **Criterios:** cookie de sesión firmada (jose), proxy protege `/dashboard`, `/api` devuelve 401.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** US-01 · **Estado:** Hecho

### US-03 — Gestión de perfil
- **Como** usuario, **quiero** editar mi nombre/teléfono y cambiar mi contraseña, **para** mantener mis datos actualizados.
- **Criterios:** endpoints `/api/profile` y `/api/profile/password`, verificación de contraseña actual.
- **Prioridad:** Media · **Puntos:** 3 · **Depende de:** US-02 · **Estado:** Hecho

## Épica E2 — Descubrimiento de barberías

### US-04 — Búsqueda y filtros de barberías
- **Como** cliente, **quiero** buscar barberías por texto, ciudad, servicio y radio de distancia, **para** encontrar opciones cercanas.
- **Criterios:** `listBarbershops` con haversine, filtros por query params, resultados ordenados por distancia.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** — · **Estado:** Hecho

### US-05 — Mapa de barberías
- **Como** cliente, **quiero** ver marcadores en Google Maps, **para** ubicar visualmente cada negocio.
- **Criterios:** mapa con marcadores y popup; fallback informativo sin API key.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** US-04 · **Estado:** Hecho (pendiente verificación con API key real)

### US-06 — Detalle de barbería
- **Como** cliente, **quiero** ver servicios, precios, barberos, horarios e imágenes, **para** decidir dónde reservar.
- **Criterios:** página `/barbershops/[slug]` con toda la info pública.
- **Prioridad:** Alta · **Puntos:** 3 · **Depende de:** US-04 · **Estado:** Hecho

## Épica E3 — Gestión de barbería

### US-07 — Registro y edición del negocio
- **Como** admin de barbería, **quiero** registrar y editar los datos de mi negocio, **para** mostrar información correcta.
- **Criterios:** formulario con slug único, mapa para coordenadas, validaciones.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** US-02 · **Estado:** Hecho

### US-08 — Gestión de servicios, barberos, horarios e imágenes
- **Como** admin de barbería, **quiero** crear/editar/eliminar servicios, barberos, horarios semanales e imágenes, **para** mantener mi oferta actualizada.
- **Criterios:** CRUD completo vía API + UI en dashboard.
- **Prioridad:** Alta · **Puntos:** 8 · **Depende de:** US-07 · **Estado:** Hecho

### US-09 — Generación y bloqueo de slots
- **Como** admin de barbería, **quiero** generar slots por servicio/barbero y bloquear los no disponibles, **para** controlar la agenda.
- **Criterios:** generación masiva, estados AVAILABLE/BLOCKED/BOOKED, unique constraint anti-duplicados.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** US-08 · **Estado:** Hecho

## Épica E4 — Gestión de citas

### US-10 — Reserva de cita
- **Como** cliente, **quiero** elegir servicio, barbero, fecha y horario, **para** confirmar mi cita.
- **Criterios:** disponibilidad en tiempo real, creación transaccional del slot+appointment+payment, total calculado en servidor.
- **Prioridad:** Alta · **Puntos:** 8 · **Depende de:** US-06, US-09 · **Estado:** Hecho

### US-11 — Prevención de doble reserva
- **Como** sistema, **quiero** rechazar reservas sobre slots no disponibles, **para** evitar conflictos.
- **Criterios:** `@@unique([barberId, serviceId, date, startTime])` + validación transaccional → HTTP 409.
- **Prioridad:** Alta · **Puntos:** 3 · **Depende de:** US-10 · **Estado:** Hecho (verificado: segundo intento → 409)

### US-12 — Cancelación y políticas
- **Como** cliente, **quiero** cancelar mi cita si la política lo permite, **para** liberar el horario.
- **Criterios:** `canCancelAppointment`, liberación del slot en transacción, cancelReason registrado.
- **Prioridad:** Media · **Puntos:** 3 · **Depende de:** US-10 · **Estado:** Hecho

### US-13 — Dashboard de cliente
- **Como** cliente, **quiero** ver próximas citas e historial, **para** gestionar mis reservas.
- **Criterios:** `/dashboard/customer` + `/history`, estados y totales.
- **Prioridad:** Media · **Puntos:** 3 · **Depende de:** US-10 · **Estado:** Hecho

## Épica E5 — Pagos

### US-14 — Checkout con Stripe
- **Como** cliente, **quiero** pagar mi cita con tarjeta en Stripe test, **para** confirmar la reserva.
- **Criterios:** Stripe Checkout Session, redirect, estados PENDING/PAID/FAILED, sin datos de tarjeta en BD.
- **Prioridad:** Alta · **Puntos:** 8 · **Depende de:** US-10 · **Estado:** Implementado — pendiente verificación con llaves reales

### US-15 — Verificación de pago en servidor
- **Como** sistema, **quiero** confirmar el pago solo tras verificación con Stripe (webhook/verify), **para** impedir citas "pagadas" falsas.
- **Criterios:** `/api/payments/webhook` con firma, `/api/payments/verify`, cita → CONFIRMED solo con pago PAID.
- **Prioridad:** Alta · **Puntos:** 5 · **Depende de:** US-14 · **Estado:** Implementado — pendiente verificación con llaves reales

## Épica E6 — Administración del sistema

### US-16 — Panel de administración
- **Como** admin del sistema, **quiero** ver estadísticas, usuarios, barberías y citas, **para** supervisar la plataforma.
- **Criterios:** `/dashboard/admin` con métricas, búsqueda/filtros, cambio de rol, activar/desactivar cuentas.
- **Prioridad:** Media · **Puntos:** 5 · **Depende de:** US-02 · **Estado:** Hecho

## Resumen de puntos

| Épica | Puntos |
|---|---|
| E1 Autenticación | 11 |
| E2 Descubrimiento | 13 |
| E3 Gestión barbería | 18 |
| E4 Citas | 14 |
| E5 Pagos | 13 |
| E6 Administración | 5 |
| **Total** | **74** |
