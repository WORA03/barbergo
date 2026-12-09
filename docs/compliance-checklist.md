# BarberGo — Checklist de Cumplimiento (ITLA — Programación III)

Estado al cierre del desarrollo: ✅ implementado y verificado · 🟡 implementado, pendiente de credencial externa · ⬜ pendiente

## Entregables de código

| Requisito | Estado | Evidencia |
|---|---|---|
| Código fuente funcional completo | ✅ | `src/` — 127 archivos, `npm run build` exitoso |
| Esquema y migraciones de BD | ✅ | `prisma/schema.prisma`, `migrations/20261209181656_init` |
| Seed data | ✅ | `prisma/seed.ts` — 3 barberías reales, `npm run db:seed` OK |
| README con instalación/pruebas/deploy | ✅ | `README.md` |
| `.env.example` sin credenciales reales | ✅ | `.env.example` |
| `.env` con secretos fuera de Git | ✅ | `.gitignore` (`.env*`, excepción `.env.example`) |

## Funcionalidades (módulos A–G)

| Módulo | Estado | Evidencia |
|---|---|---|
| A — Autenticación (registro, login, logout, hash, validación, RBAC, rutas protegidas, perfil) | ✅ | `src/lib/auth.ts`, `src/proxy.ts`, `src/server/services/authService.ts`; E2E login pass |
| B — Dashboard cliente (info, próximas, historial, cancelación, perfil) | ✅ | `src/app/dashboard/customer/*`, `customer-appointment-list.tsx` |
| C — Descubrimiento (cercanos, mapa, marcadores, búsqueda, filtros, info, horarios, servicios, direcciones) | 🟡 | Implementado; mapa requiere API key real. Dirección usa enlace de Google Maps |
| D — Gestión barbería (registro, edición, imágenes, servicios CRUD, precios, horarios, slots, reservas) | ✅ | `src/app/dashboard/barbershop/*`, APIs `/api/barbershops/[id]/*` |
| E — Citas (servicio, barbero, fecha, horario, confirmación, cancelación, anti doble reserva) | ✅ | `appointmentService.ts`; verificado reserva + 409 en vivo |
| F — Pagos (precio, total, Stripe test, referencias, confirmación, fallos, verificación server-side) | 🟡 | `paymentService.ts`, `/api/payments/*`; falta llaves Stripe reales para prueba en sandbox |
| G — Administración (usuarios, barberías, cuentas, citas, estadísticas) | ✅ | `src/app/dashboard/admin/*`, `adminService.ts` |

## UI/UX y páginas requeridas

Las 12 páginas existen y funcionan: landing, login, registro, descubrimiento, detalle, booking, pago, dashboard cliente, dashboard barbería, dashboard admin, perfil, historial. ✅

## Ingeniería y arquitectura

| Requisito | Estado |
|---|---|
| Arquitectura modular / separación de capas | ✅ servicios + route handlers + componentes |
| Componentes y servicios reutilizables | ✅ `src/components/ui`, `src/server/services` |
| Esquemas de validación (Zod) | ✅ `src/lib/validations.ts` |
| Manejo de errores y mensajes significativos | ✅ `src/lib/api.ts`, errores en español |
| Configuración centralizada | ✅ `src/lib/config.ts` |
| Migraciones y seed | ✅ |
| Documentación de API | 🟡 implícita en rutas; completar OpenAPI si el profesor lo exige |
| Secretos fuera del frontend | ✅ |

## Scrum

| Requisito | Estado | Evidencia |
|---|---|---|
| Objetivo del proyecto | ✅ | `docs/scrum/01` |
| Alcance (incluido/excluido/límites/supuestos) | ✅ | `docs/scrum/01` |
| Equipo con roles realistas (individual simulado, declarado) | ✅ | `docs/scrum/01` §6 |
| ≥10 user stories con formato completo | ✅ | 16 historias, `docs/scrum/02` |
| ≥6 épicas | ✅ | E1–E6 |
| Story points Fibonacci | ✅ | 74 pts total |
| Ceremonias con calendario | ✅ | `docs/scrum/03` |
| Planificación por sprints | ✅ | 6 sprints |
| Setup Jira/Azure DevOps documentado | ✅ | `docs/scrum/04` (sin afirmar creación externa) |
| Release notes | ✅ | `docs/release-notes.md` |

## Pruebas

| Requisito | Estado | Evidencia |
|---|---|---|
| RF-001…RF-015 documentados | ✅ | `docs/testing/plan.md` |
| RNF-001…RNF-007 | ✅ | `docs/testing/plan.md` |
| Criterios aceptación/rechazo | ✅ | `plan.md` §3 |
| Plantilla de caso de prueba | ✅ | `plan.md` §5 + `test-cases.md` |
| Unitarias (Vitest) | ✅ | 10/10 pass |
| E2E (Playwright) | ✅ | 6/6 pass |
| API testing | ✅ | verificado con curl/python (reserva, 409, 503) |
| Resultados reales sin fabricar | ✅ | `docs/testing/results.md` |
| Calendario de pruebas | ✅ | `plan.md` §6 |

## Documentos y entrega

| Entregable | Estado | Evidencia |
|---|---|---|
| Informe académico en español (35 secciones) | ✅ | `docs/report/BarberGo_Informe_Final.docx` |
| PDF generado desde el documento | ✅ | `docs/report/BarberGo_Informe_Final.pdf` |
| Placeholders para datos personales | ✅ | portada del informe |
| Guion de video en español | ✅ | `docs/demo-script.md` |
| Instrucciones de despliegue | ✅ | README §Despliegue |
| Instrucciones de repo GitHub | ✅ | README + historial git real |
| Instrucciones Jira/Azure DevOps | ✅ | `docs/scrum/04` |
| Git con commits significativos | ✅ | `main` + `develop`, 4 commits |

## Pendientes que requieren acción del usuario

1. **Stripe test keys** → configurar `.env`, ejecutar pago sandbox real (TC-010/013).
2. **Google Maps API key** → habilitar Maps JavaScript API y verificar marcadores.
3. **Datos personales** → completar nombre, matrícula, profesor y fecha en la portada del informe.
4. **GitHub remote** → crear repo y `git remote add origin … && git push`.
5. **Tablero Jira/Azure DevOps** → crearlo siguiendo `docs/scrum/04` (opcional pero recomendado).
