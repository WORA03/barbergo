# BarberGo — Resultados de Pruebas (reales)

Fecha de ejecución: durante el desarrollo del proyecto. Entorno: Windows, Node 24, PostgreSQL 17 local, `next dev`/`next build`.

## 1. Pruebas unitarias — Vitest

Comando: `npm run test`

**Resultado: 2 archivos, 10 pruebas — 10 passed, 0 failed.**

- `tests/unit/utils.test.ts` (5): `cn`, `slugify`, `formatPrice`, `timeToMinutes`/`minutesToTime`, `getInitials`.
- `tests/unit/validations.test.ts` (5): register válido/inválido, login, serviceSchema, appointmentCreateSchema.

Nota: durante el desarrollo una aserción de `getInitials` falló ("AP" vs "AM") y se corrigió el test; resultado final limpio.

## 2. Pruebas E2E — Playwright

Comando: `npx playwright test` (chromium instalado con `npx playwright install chromium`)

**Resultado: 6 pruebas — 6 passed, 0 failed (~11 s).**

| Prueba | Estado |
|---|---|
| Landing carga con CTA | Pass |
| Navegación a registro/login | Pass |
| Búsqueda lista barberías del seed | Pass |
| Detalle muestra servicios | Pass |
| Login incorrecto muestra error | Pass |
| Login demo → dashboard "Hola, …" | Pass |

Evidencia: salida de consola de Playwright; screenshots solo en fallo (no hubo fallos).

## 3. Pruebas de API — manuales (curl/Python)

Ejecutadas contra `next dev` + PostgreSQL local con seed cargado:

| Verificación | Resultado |
|---|---|
| `GET /` → 200 | Pass |
| `GET /barbershops` → 200 | Pass |
| `POST /api/auth/login` (cliente demo) → 200 + cookie | Pass |
| `GET /api/auth/me` con cookie → usuario correcto | Pass |
| `GET /api/barbershops?lat&lng&radiusKm` → 3 barberías | Pass |
| `GET /api/barbershops/by-slug/el-trono` → 200 | Pass |
| `GET .../availability` → slots disponibles | Pass |
| `POST /api/appointments` → cita creada `PENDING_PAYMENT` | Pass |
| Segundo `POST /api/appointments` mismo slot → **409** | Pass (prevención de conflicto) |
| `POST /api/payments/checkout` sin Stripe → **503** controlado | Pass |
| `npm run build` → compilación exitosa (todas las rutas) | Pass |
| `npx tsc --noEmit` → 0 errores | Pass |
| `npm run db:seed` → seed aplicado | Pass |

## 4. Pendientes de verificación externa

| Ítem | Motivo | Acción requerida |
|---|---|---|
| Stripe Checkout real en sandbox | Faltan `STRIPE_SECRET_KEY`/publishable test | Configurar `.env`, ejecutar TC-010/013 |
| Webhook Stripe | Requiere `STRIPE_WEBHOOK_SECRET` y endpoint público (Stripe CLI) | `stripe listen --forward-to localhost:3000/api/payments/webhook` |
| Google Maps con API key real | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` es placeholder | Obtener key y habilitar Maps JS API |

## 5. Defectos encontrados y corregidos durante el desarrollo

1. Conflicto de rutas `/api/barbershops/[id]` vs `[slug]` → resuelto moviendo las rutas públicas a `/api/barbershops/by-slug/[slug]`.
2. `export const dynamic` incompatible con `cacheComponents` → se desactivó `cacheComponents`/`partialPrefetching` en `next.config.ts`.
3. Aserción incorrecta en test de `getInitials` → corregida.
4. Labels sin `htmlFor` en login/registro → corregido (accesibilidad).
5. Tarjeta decorativa con datos ficticios en landing → reemplazada por contenido real.

## 6. Comandos para reproducir

```bash
npm install
cp .env.example .env   # configurar DATABASE_URL, AUTH_SECRET
npx prisma migrate deploy
npm run db:seed
npm run dev
npm run test           # unitarias
npm run test:e2e       # E2E (requiere npx playwright install chromium la 1ra vez)
```
