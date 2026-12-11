# BarberGo

Plataforma web para descubrir barberías cercanas, explorar servicios y barberos, reservar citas en línea y pagar con Stripe. Proyecto final de Programación III — ITLA.

## Objetivos

- Permitir a los clientes encontrar barberías por ubicación, ciudad o servicio.
- Gestionar el catálogo, horarios y slots reservables de cada barbería.
- Reservar citas sin conflictos mediante validación en servidor y restricciones de base de datos.
- Cobrar en línea con Stripe (modo prueba) y confirmar el pago verificado en servidor.
- Ofrecer paneles separados para cliente, administrador de barbería y administrador del sistema.

## Stack

- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide React.
- **Backend:** Next.js Route Handlers + servicios de dominio en `src/server/services`.
- **Base de datos:** PostgreSQL + Prisma ORM.
- **Auth:** bcryptjs + sesión firmada en cookie (`jose`), RBAC por rol.
- **Pagos:** Stripe Checkout en modo prueba (nunca se almacenan datos de tarjeta).
- **Mapas:** Google Maps JavaScript API (degrada con gracia sin API key).
- **Pruebas:** Vitest + React Testing Library + Playwright.

## Estructura

```text
prisma/            Esquema, migraciones y seed
src/app/           Páginas (App Router) y API routes
src/components/    Componentes UI reutilizables
src/lib/           db, auth, session, validaciones, config, stripe
src/server/services/  Lógica de negocio por módulo
src/proxy.ts       Protección de rutas (antes middleware.ts en Next 16)
tests/             unit/, integration/, e2e/
docs/              scrum/, testing/, report/, demo
```

## Requisitos

- Node.js 20+ (desarrollado con Node 24).
- PostgreSQL 15+ (desarrollado con PostgreSQL 17 local).
- Opcional: API key de Google Maps y llaves de Stripe para probar esas integraciones.

## Instalación

```bash
npm install
cp .env.example .env
# editar .env con DATABASE_URL y credenciales
npx prisma migrate deploy
npm run db:seed
npm run dev
```

Abrir http://localhost:3000

## Variables de entorno

Ver `.env.example`. Resumen:

| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Cadena de conexión PostgreSQL. |
| `AUTH_SECRET` | Secreto para firmar la sesión (mín. 32 chars). |
| `APP_URL` | URL pública de la app (redirects de Stripe). |
| `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` | API key de Google Maps (opcional; sin ella el mapa muestra fallback). |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Llaves Stripe test mode. |
| `STRIPE_WEBHOOK_SECRET` | Secreto del webhook de Stripe. |

## Cuentas demo (seed)

| Rol | Email | Contraseña |
|---|---|---|
| Admin sistema | `admin@barbergo.test` | `Demo1234!` |
| Cliente | `cliente@barbergo.test` | `Demo1234!` |
| Dueños de barbería | `dueno1@`, `dueno2@`, `dueno3@barbergo.test` | `Demo1234!` |

## Scripts

```bash
npm run dev          # servidor de desarrollo
npm run build        # build de producción
npm run lint         # ESLint
npm run test         # Vitest (unitarios)
npm run test:e2e     # Playwright (requiere app corriendo o la levanta sola)
npm run db:migrate   # prisma migrate dev
npm run db:seed      # datos de desarrollo
```

## Pruebas

- **Unitarias/integración:** `npm run test` — 10 pruebas (utils, validaciones Zod).
- **E2E:** `npx playwright install chromium` una sola vez, luego `npm run test:e2e` — 6 flujos (landing, auth, búsqueda, detalle, login demo).
- Resultados reales documentados en `docs/testing/results.md`.

## Funcionalidades implementadas

- Registro, login, logout, perfil y cambio de contraseña.
- Descubrimiento de barberías con búsqueda, filtros y mapa.
- Detalle de barbería: servicios, barberos, horarios, imágenes.
- Reserva de citas con slots, prevención de doble reserva (unique constraint + transacción).
- Cancelación de citas según política.
- Pago con Stripe Checkout + webhook de verificación.
- Dashboard de cliente (próximas citas e historial).
- Dashboard de barbería (servicios, barberos, horarios, slots, reservas).
- Dashboard de administración del sistema (usuarios, barberías, citas, estadísticas).

## Despliegue

1. Crear proyecto en Vercel y conectar el repositorio.
2. Configurar las variables de entorno del proyecto.
3. Apuntar `DATABASE_URL` a PostgreSQL administrado (Neon, Supabase, etc.).
4. Ejecutar `npx prisma migrate deploy` contra la base de datos.
5. Configurar el webhook de Stripe hacia `/api/payments/webhook`.

## Documentación

- `docs/scrum/` — visión, alcance, backlog, sprints, ceremonias, setup de Jira.
- `docs/testing/` — plan de pruebas, casos y resultados reales.
- `docs/demo-script.md` — guion de demostración en video.
- `docs/release-notes.md` — alcance del primer release.
- `docs/report/` — informe académico (DOCX/PDF).
