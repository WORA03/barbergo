# BarberGo — Configuración del tablero (Jira / Azure DevOps)

> Este documento describe **cómo** crear el proyecto en Jira o Azure DevOps. No afirma que el tablero externo ya exista; créalo con estas instrucciones.

## Opción A — Jira (recomendada)

1. Crear proyecto **Kanban** o **Scrum** llamado `BarberGo`.
2. Tipos de issue a usar: `Epic`, `Story`, `Task`, `Bug`.
3. Crear los 6 épicos del backlog (`docs/scrum/02-product-backlog.md`):
   - E1 Autenticación y gestión de usuarios
   - E2 Descubrimiento de barberías
   - E3 Gestión de barbería
   - E4 Gestión de citas
   - E5 Procesamiento de pagos
   - E6 Administración y reportería
4. Crear una historia por cada US-01…US-16 con:
   - Resumen = texto "Como… quiero… para…".
   - Descripción = criterios de aceptación del documento.
   - Story Points = Fibonacci del backlog.
   - Prioridad = Alta/Media.
   - Sprint = según `docs/scrum/03-sprints-and-ceremonies.md`.
5. Configurar el board con columnas: `To Do → In Progress → In Review → Done`.
6. Usar labels: `frontend`, `backend`, `db`, `stripe`, `maps`, `tests`.

## Opción B — Azure DevOps

1. Crear proyecto `BarberGo` con proceso **Agile** o **Scrum**.
2. Work item types: `Epic`, `User Story`, `Task`, `Bug`.
3. Repetir la importación de épicas e historias del backlog.
4. Usar **Boards → Sprints** para asignar historias a sprints.
5. Área path sugerido: `BarberGo\App`, `BarberGo\API`, `BarberGo\DB`, `BarberGo\QA`.

## Campos recomendados por tarjeta

| Campo | Valor |
|---|---|
| Story Points | 1, 2, 3, 5, 8, 13 |
| Priority | Highest/High/Medium |
| Acceptance Criteria | enlazar a `docs/scrum/02-product-backlog.md` |
| Definition of Done | tsc limpio, build OK, tests relevantes pasan, docs actualizadas |
| Labels | módulo + tipo de prueba |
