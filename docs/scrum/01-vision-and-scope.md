# BarberGo — Visión, Objetivo y Alcance

## 1. Problema

Las barberías de barrio en República Dominicana gestionan citas por teléfono o WhatsApp. Esto genera:

- Pérdida de clientes por no responder a tiempo.
- Doble reserva del mismo horario.
- Falta de visibilidad del catálogo de servicios y precios.
- Imposibilidad de pagar por adelantado.

## 2. Solución propuesta

BarberGo es una plataforma web que conecta clientes con barberías locales:

1. El cliente descubre barberías cercanas en un mapa.
2. Revisa servicios, precios, barberos y horarios.
3. Reserva un slot disponible.
4. Paga en línea con Stripe.
5. La barbería gestiona su catálogo, horarios y reservas desde un panel.
6. El administrador del sistema supervisa usuarios, negocios y métricas.

## 3. Objetivo general

Desarrollar una aplicación web funcional que digitalice el proceso de descubrimiento, reserva y pago de citas de barbería, demostrando el uso de metodologías ágiles, pruebas automatizadas y documentación profesional.

## 4. Objetivos específicos

- Implementar autenticación segura con roles (cliente, admin barbería, admin sistema).
- Integrar Google Maps para descubrimiento geográfico.
- Gestionar citas con prevención de conflictos a nivel de base de datos.
- Integrar Stripe en modo prueba con verificación server-side.
- Cubrir los flujos principales con pruebas unitarias y E2E.

## 5. Alcance del MVP (primer release)

### Incluido

- Registro/login/logout, roles y rutas protegidas.
- Perfil de usuario y cambio de contraseña.
- Registro y gestión de barbería (datos, servicios, barberos, horarios, imágenes por URL).
- Slots reservables generados por la barbería.
- Descubrimiento con filtros y mapa.
- Reserva, confirmación, cancelación y listado de citas.
- Pago con Stripe Checkout + webhook.
- Dashboards de cliente, barbería y sistema.

### Excluido del primer release

- App móvil nativa.
- Chat en tiempo real cliente–barbería.
- Reseñas y calificaciones públicas.
- Notificaciones push/SMS.
- Programa de lealtad.
- Multi-sucursal por barbería.
- Subida real de imágenes a storage (se aceptan URLs; integración con S3/Vercel Blob queda como mejora).

### Limitaciones técnicas

- Google Maps requiere API key válida; sin ella el mapa muestra un panel informativo.
- Stripe requiere llaves test; sin ellas el checkout responde 503 controlado.
- Las citas confirmadas dependen de la verificación del pago (webhook o verify endpoint).

### Supuestos

- Una barbería = un propietario administrador.
- Los slots los genera manualmente el administrador de la barbería.
- Precios en DOP/USD según configuración (`STRIPE_CURRENCY`).

## 6. Equipo (Scrum simulado — proyecto individual)

El proyecto es individual. Los roles Scrum son **asignaciones simuladas** para fines académicos; no existen otros miembros reales.

| Rol Scrum | Responsable real | Función |
|---|---|---|
| Product Owner | Estudiante | Define prioridad del backlog y criterios de aceptación. |
| Scrum Master | Estudiante | Facilita ceremonias, sprints y DoD. |
| Development Team | Estudiante | Implementa frontend, backend, BD, tests. |
| QA Engineer | Estudiante | Diseña y ejecuta pruebas, documenta defectos. |
