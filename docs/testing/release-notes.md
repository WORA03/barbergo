# BarberGo — Release Notes (MVP / Primer Release)

## Versión 0.1.0 — MVP

### Nuevo

- **Autenticación:** registro, login, logout, sesión firmada, roles (CUSTOMER, BARBER_SHOP_ADMIN, SYSTEM_ADMIN), rutas protegidas, perfil y cambio de contraseña.
- **Descubrimiento:** listado de barberías con búsqueda por texto/ciudad/servicio, filtro por radio (haversine) y mapa con marcadores (Google Maps con fallback).
- **Detalle de barbería:** servicios con precios, barberos, horarios de atención, imágenes.
- **Reservas:** selección de servicio/barbero/fecha/slot, creación transaccional, prevención de doble reserva (HTTP 409), cancelación con liberación de slot.
- **Pagos:** Stripe Checkout en modo prueba, webhook de verificación, estados de pago persistidos; sin Stripe configurado responde 503 controlado.
- **Dashboards:** cliente (próximas citas + historial), barbería (servicios, barberos, horarios, slots, reservas), sistema (estadísticas, gestión de usuarios/barberías/citas).
- **Datos:** seed con 3 barberías reales de Santo Domingo, servicios, barberos, horarios y slots.

### Mejoras técnicas

- Prisma + PostgreSQL con migraciones versionadas.
- Validación centralizada con Zod y mensajes en español.
- Arquitectura por servicios (`src/server/services`) sin lógica duplicada en componentes.
- Suite de pruebas: 10 unitarias (Vitest) + 6 E2E (Playwright), todas en verde.

### Limitaciones conocidas del release

- Pago en vivo requiere llaves Stripe test; sin ellas el checkout se deshabilita de forma controlada.
- Mapa requiere `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` válida; sin ella se muestra fallback.
- Imágenes de barbería por URL (sin upload a storage todavía).
- Las citas quedan `PENDING_PAYMENT` hasta confirmación de pago.

### Próximas versiones (planeado)

- Notificaciones por email/SMS de confirmación y recordatorio.
- Reseñas y calificaciones.
- Subida de imágenes a Vercel Blob/S3.
- Panel de reportes avanzado para admin.
