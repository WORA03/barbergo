# BarberGo — Plan de Pruebas

## 1. Requisitos funcionales (RF)

| ID | Requisito | Historias |
|---|---|---|
| RF-001 | Registro de usuario con validación y contraseña hasheada | US-01 |
| RF-002 | Login/logout con sesión segura y RBAC | US-02 |
| RF-003 | Gestión de perfil y contraseña | US-03 |
| RF-004 | Búsqueda de barberías por texto/ciudad/servicio/distancia | US-04 |
| RF-005 | Visualización de barberías en mapa | US-05 |
| RF-006 | Detalle de barbería (servicios, barberos, horarios) | US-06 |
| RF-007 | CRUD de barbería, servicios, barberos, horarios, imágenes | US-07, US-08 |
| RF-008 | Generación y bloqueo de slots reservables | US-09 |
| RF-009 | Reserva de cita con slot disponible | US-10 |
| RF-010 | Prevención de doble reserva | US-11 |
| RF-011 | Cancelación según política | US-12 |
| RF-012 | Dashboard de cliente (próximas + historial) | US-13 |
| RF-013 | Checkout de pago con Stripe | US-14 |
| RF-014 | Verificación de pago en servidor (webhook/verify) | US-15 |
| RF-015 | Panel admin: usuarios, barberías, citas, estadísticas | US-16 |

## 2. Requisitos no funcionales (RNF)

| ID | Requisito | Medida / verificación |
|---|---|---|
| RNF-001 | Rendimiento | páginas principales < 3 s en dev local |
| RNF-002 | Seguridad | contraseñas con bcrypt (coste 10), sesión firmada, RBAC server-side |
| RNF-003 | Usabilidad | UI responsive, formularios con labels accesibles, estados de carga/error |
| RNF-004 | Fiabilidad | transacciones Prisma para citas; constraints únicos en BD |
| RNF-005 | Mantenibilidad | servicios por módulo, validación Zod centralizada, convenciones consistentes |
| RNF-006 | Compatibilidad | navegadores modernos; diseño responsive |
| RNF-007 | Accesibilidad | labels asociados, contraste, navegación por teclado en formularios |

## 3. Criterios de aceptación y rechazo

- **Aceptar** un caso cuando el resultado real coincide con el esperado y no hay defectos bloqueantes.
- **Rechazar** cuando: crash, dato inconsistente, bypass de autorización, o mensaje de error genérico sin causa.

## 4. Tipos de prueba y cobertura

| Tipo | Herramienta | Cobertura |
|---|---|---|
| Unitarias | Vitest | utils (`cn`, `slugify`, `formatPrice`, tiempo), esquemas Zod |
| E2E | Playwright | landing, registro/login, búsqueda, detalle, login demo, error de login |
| API (manual) | curl/Python | registro, login, me, listado, disponibilidad, reserva, conflicto 409, checkout sin Stripe → 503 |
| Validación de formularios | Vitest (schemas) | register, login, service, appointment |
| Autorización | curl | endpoints protegidos → 401 sin sesión |
| Pago sandbox | pendiente | requiere llaves Stripe test reales |
| Responsive | inspección + Playwright | layouts sm/md/lg |

## 5. Plantilla de caso de prueba

| Campo | Valor |
|---|---|
| Test Case ID | TC-XXX |
| Requirement ID | RF-XXX |
| User Story ID | US-XX |
| Descripción | … |
| Precondiciones | … |
| Datos de prueba | … |
| Pasos | 1…n |
| Resultado esperado | … |
| Resultado real | … |
| Estado | Pass / Fail / Pending |
| Evidencia | captura/log |
| Tester | … |
| Fecha | … |

## 6. Calendario de pruebas

| Fase | Rol | Inicio | Fin | Herramienta |
|---|---|---|---|---|
| Unitarias | QA | Sprint 1 | continuo | Vitest |
| Integración/API | Dev+QA | Sprint 2 | continuo | curl, scripts Python |
| E2E smoke | QA | Sprint 5 | una vez | Playwright |
| Sandbox Stripe | QA | Sprint 4 | pendiente llaves | Stripe test |
| Regresión final | QA | Sprint 5 | fin | Playwright + manual |
