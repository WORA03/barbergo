# BarberGo — Guion de Demostración en Video (español)

Duración estimada: 6–8 minutos. Mostrar **solo funcionalidad real**; si una integración externa no está configurada, decirlo explícitamente.

## 1. Introducción (0:00–0:30)
- Presentarse y nombrar el proyecto: **BarberGo — Proyecto Final, Programación III, ITLA**.
- Mostrar la landing page (`/`): propuesta de valor, CTAs.

## 2. Registro y autenticación (0:30–1:30)
- Ir a `/register`, crear una cuenta de cliente nueva (o usar `cliente@barbergo.test` / `Demo1234!`).
- Mostrar validaciones: intentar email inválido → error por campo.
- Logout y login de nuevo.

## 3. Descubrimiento de barberías (1:30–2:30)
- Ir a `/barbershops`.
- Aplicar filtros: ciudad "Santo Domingo", servicio, texto de búsqueda.
- Mostrar el mapa con marcadores (si no hay API key, explicar el fallback y mostrar la lista).

## 4. Detalle y reserva (2:30–4:00)
- Abrir "Barbería El Trono" → mostrar servicios, precios, barberos, horarios.
- Ir a "Reservar" → elegir servicio, barbero, fecha y horario disponible.
- Confirmar la cita → llega a la pantalla de pago con el total.
- Explicar: el slot se marca BOOKED en transacción; un segundo intento devuelve 409 (mostrarlo si es posible).

## 5. Pago (4:00–4:45)
- Si hay llaves Stripe test: completar Checkout con la tarjeta `4242 4242 4242 4242` y mostrar confirmación.
- Si no: explicar que Stripe está en modo prueba pendiente de llaves, mostrar el estado `PENDING_PAYMENT` y el endpoint de checkout devolviendo 503 controlado. **No simular el pago.**

## 6. Dashboards (4:45–5:45)
- Dashboard cliente: próxima cita, historial, cancelación.
- Login como `dueno1@barbergo.test` → dashboard barbería: servicios, horarios, slots, reservas.
- Login como `admin@barbergo.test` → panel admin: estadísticas, usuarios, barberías, citas.

## 7. Pruebas automatizadas (5:45–6:15)
- Mostrar el repo en GitHub (estructura `src/`, `tests/`, `docs/`).
- Ejecutar `npm run test` → 10 unitarias en verde.
- Ejecutar `npm run test:e2e` → 6 E2E en verde.

## 8. Documentación y cierre (6:15–7:00)
- Recorrer `docs/`: backlog (16 historias, 6 épicas), plan de sprints, plan de pruebas, resultados reales.
- Mostrar el informe académico (PDF/DOCX).
- Conclusión: resumen de lo construido, limitaciones honestas y trabajo futuro.

## Checklist previo a grabar

- [ ] `npm run db:seed` ejecutado.
- [ ] App corriendo en `localhost:3000`.
- [ ] Llaves Stripe/Google Maps configuradas o limitación explicada.
- [ ] `npm run test` y `npm run test:e2e` en verde.
- [ ] Credenciales demo a la mano.
