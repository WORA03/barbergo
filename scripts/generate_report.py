# Generates BarberGo academic report in DOCX and PDF.
# Usage: python scripts/generate_report.py
import os
from docx import Document
from docx.shared import Pt, Inches, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "docs", "report")
os.makedirs(OUT_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Content model: list of blocks
#   ("h1", text) ("h2", text) ("p", text) ("bullet", text) ("table", headers, rows)
# ---------------------------------------------------------------------------

SECTIONS = []

def H1(t): SECTIONS.append(("h1", t))
def H2(t): SECTIONS.append(("h2", t))
def P(t): SECTIONS.append(("p", t))
def B(t): SECTIONS.append(("bullet", t))
def T(headers, rows): SECTIONS.append(("table", headers, rows))

# ---- Portada ----
SECTIONS.append(("cover", {
    "title": "BarberGo",
    "subtitle": "Plataforma web de descubrimiento, reserva y pago de citas de barbería",
    "course": "Proyecto Final — Programación III",
    "institution": "Instituto Tecnológico de las Américas (ITLA)",
    "fields": [
        ("Nombre del estudiante", "[NOMBRE COMPLETO]"),
        ("Matrícula ITLA", "[MATRÍCULA]"),
        ("Profesor", "[PROFESOR]"),
        ("Fecha de entrega", "[FECHA]"),
    ],
}))

H1("1. Introducción")
P("BarberGo es una plataforma web que permite a los clientes descubrir barberías cercanas, consultar servicios, precios, barberos y horarios, reservar citas en línea y pagar con Stripe. El sistema conecta a clientes con negocios locales y ofrece paneles de administración diferenciados por rol.")
P("El proyecto responde a una necesidad real del sector: la agenda de barberías pequeñas se gestiona hoy por teléfono o mensajería, lo que genera pérdidas de clientes, dobles reservas y falta de visibilidad comercial.")

H1("2. Descripción del proyecto")
P("BarberGo digitaliza el ciclo completo de la cita: descubrimiento geográfico con Google Maps, catálogo de servicios por barbería, agenda de slots reservables, reserva transaccional con prevención de conflictos y pago verificado en servidor con Stripe en modo prueba.")
P("La plataforma contempla tres roles: CLIENTE (descubre y reserva), ADMIN DE BARBERÍA (gestiona su negocio) y ADMIN DE SISTEMA (supervisa la plataforma).")

H1("3. Nombre del proyecto")
P("BarberGo — nombre derivado de 'barber' y 'go', que transmite agilidad y movilidad en la reserva de servicios de barbería.")

H1("4. Tecnologías utilizadas")
T(["Capa", "Tecnología"], [
    ["Frontend", "Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide React"],
    ["Backend", "Next.js Route Handlers, Node.js, TypeScript"],
    ["Base de datos", "PostgreSQL 17, Prisma ORM 6"],
    ["Autenticación", "bcryptjs, jose (JWT en cookie de sesión), RBAC"],
    ["Mapas", "Google Maps JavaScript API (@vis.gl/react-google-maps)"],
    ["Pagos", "Stripe Checkout (modo prueba) + webhook"],
    ["Validación", "Zod"],
    ["Pruebas", "Vitest, React Testing Library, Playwright"],
    ["Control de versiones", "Git / GitHub"],
    ["Gestión", "Jira o Azure DevOps (documentado en docs/scrum)"],
])

H1("5. Objetivo general")
P("Diseñar e implementar una aplicación web funcional que digitalice el descubrimiento, la reserva y el pago de citas de barbería, aplicando metodologías ágiles Scrum, pruebas automatizadas y documentación técnica profesional.")

H1("6. Objetivos específicos")
B("Implementar autenticación segura con tres roles y rutas protegidas.")
B("Integrar descubrimiento geográfico de barberías con Google Maps.")
B("Gestionar servicios, barberos, horarios y slots por barbería.")
B("Reservar citas con prevención de doble reserva a nivel de base de datos.")
B("Procesar pagos con Stripe en modo prueba y verificación server-side.")
B("Automatizar pruebas unitarias y E2E del flujo principal.")

H1("7. Alcance del proyecto")
H2("7.1 Incluido")
B("Registro, login, logout, perfil y cambio de contraseña.")
B("Búsqueda de barberías por texto, ciudad, servicio y radio de distancia.")
B("Detalle de barbería: servicios, barberos, horarios, imágenes.")
B("Reserva de citas con slots, confirmación y cancelación.")
B("Pago con Stripe Checkout en modo prueba.")
B("Dashboards de cliente, barbería y administrador del sistema.")
H2("7.2 Excluido")
B("Aplicación móvil nativa, chat en tiempo real, reseñas públicas, notificaciones push, programa de lealtad y multi-sucursal.")
H2("7.3 Limitaciones")
B("Google Maps requiere API key válida; Stripe requiere llaves test; las imágenes se gestionan por URL (sin storage en el release).")

H1("8. Metodología de desarrollo")
P("Se aplicó Scrum de forma adaptada a un proyecto individual: roles simulados (PO, SM, Dev, QA a cargo del mismo estudiante), sprints de dos semanas, backlog priorizado con puntos Fibonacci, ceremonias documentadas y Definition of Done por historia.")

H1("9. Cronograma del proyecto")
T(["Sprint", "Objetivo", "Historias", "Estado"], [
    ["Sprint 0", "Setup y arquitectura", "—", "Completado"],
    ["Sprint 1", "Autenticación y roles", "US-01 a US-03", "Completado"],
    ["Sprint 2", "Gestión de barbería", "US-07 a US-09", "Completado"],
    ["Sprint 3", "Descubrimiento y citas", "US-04 a US-06, US-10 a US-12", "Completado"],
    ["Sprint 4", "Pagos y dashboards", "US-13 a US-16", "En curso"],
    ["Sprint 5", "Testing y documentación", "QA transversal", "En curso"],
])

H1("10. Definición del primer release (MVP)")
P("El MVP incluye autenticación, descubrimiento con mapa, gestión de barbería, agenda de slots, reserva con prevención de conflictos, pago Stripe en modo prueba y los tres dashboards. Se detalla en docs/release-notes.md.")

H1("11. Requisitos funcionales")
T(["ID", "Requisito", "Historias"], [
    ["RF-001", "Registro con validación y hash de contraseña", "US-01"],
    ["RF-002", "Login/logout, sesión firmada y RBAC", "US-02"],
    ["RF-003", "Gestión de perfil y contraseña", "US-03"],
    ["RF-004", "Búsqueda por texto/ciudad/servicio/distancia", "US-04"],
    ["RF-005", "Visualización en mapa", "US-05"],
    ["RF-006", "Detalle de barbería", "US-06"],
    ["RF-007", "CRUD de barbería/servicios/barberos/horarios/imágenes", "US-07, US-08"],
    ["RF-008", "Generación y bloqueo de slots", "US-09"],
    ["RF-009", "Reserva de cita", "US-10"],
    ["RF-010", "Prevención de doble reserva", "US-11"],
    ["RF-011", "Cancelación según política", "US-12"],
    ["RF-012", "Dashboard de cliente", "US-13"],
    ["RF-013", "Checkout Stripe", "US-14"],
    ["RF-014", "Verificación de pago server-side", "US-15"],
    ["RF-015", "Panel de administración del sistema", "US-16"],
])

H1("12. Requisitos no funcionales")
T(["ID", "Requisito"], [
    ["RNF-001", "Rendimiento: páginas principales < 3 s en entorno local"],
    ["RNF-002", "Seguridad: bcrypt, sesión firmada, RBAC en servidor"],
    ["RNF-003", "Usabilidad: UI responsive, formularios accesibles, estados de error claros"],
    ["RNF-004", "Fiabilidad: transacciones Prisma y constraints únicos"],
    ["RNF-005", "Mantenibilidad: servicios por módulo, Zod centralizado"],
    ["RNF-006", "Compatibilidad: navegadores modernos, diseño responsive"],
    ["RNF-007", "Accesibilidad: labels asociados, contraste, navegación por teclado"],
])

H1("13. Equipo Scrum y responsabilidades")
P("Proyecto individual: los roles Scrum son asignaciones simuladas con fines académicos; no existen otros miembros reales del equipo.")
T(["Rol", "Responsable real", "Función"], [
    ["Product Owner", "Estudiante", "Backlog, prioridades, criterios de aceptación"],
    ["Scrum Master", "Estudiante", "Ceremonias, sprints, Definition of Done"],
    ["Development Team", "Estudiante", "Implementación full-stack y tests"],
    ["QA Engineer", "Estudiante", "Plan de pruebas, ejecución, reporte de defectos"],
])

H1("14. Product Backlog")
P("El backlog contiene 16 historias de usuario distribuidas en 6 épicas, con puntos Fibonacci, prioridades, dependencias y criterios de aceptación. Documento completo: docs/scrum/02-product-backlog.md. Resumen:")
T(["Épica", "Historias", "Puntos"], [
    ["E1 Autenticación y usuarios", "US-01 a US-03", "11"],
    ["E2 Descubrimiento", "US-04 a US-06", "13"],
    ["E3 Gestión de barbería", "US-07 a US-09", "18"],
    ["E4 Gestión de citas", "US-10 a US-13", "14"],
    ["E5 Pagos", "US-14 a US-15", "13"],
    ["E6 Administración", "US-16", "5"],
    ["Total", "16 historias", "74"],
])

H1("15. Épicas")
B("E1 — Autenticación y gestión de usuarios.")
B("E2 — Descubrimiento de barberías.")
B("E3 — Gestión de barbería.")
B("E4 — Gestión de citas.")
B("E5 — Procesamiento de pagos.")
B("E6 — Administración y reportería.")

H1("16. Historias de usuario")
P("Ejemplos representativos (texto completo en docs/scrum/02-product-backlog.md):")
B("US-10: Como cliente, quiero elegir servicio, barbero, fecha y horario, para confirmar mi cita.")
B("US-11: Como sistema, quiero rechazar reservas sobre slots no disponibles, para evitar conflictos.")
B("US-14: Como cliente, quiero pagar mi cita con Stripe test, para confirmar la reserva.")
B("US-16: Como admin del sistema, quiero ver estadísticas y gestionar usuarios/barberías/citas.")

H1("17. Criterios de aceptación")
P("Cada historia incluye criterios verificables en el backlog. Ejemplo (US-11): la reserva sobre un slot no disponible debe responder HTTP 409 y no crear appointment ni payment; verificado en ejecución real.")

H1("18. Story points")
P("Se usó la secuencia Fibonacci (1, 2, 3, 5, 8, 13). Total del backlog: 74 puntos estimados.")

H1("19. Planificación de sprints")
P("Seis sprints planificados (0 a 5) con objetivo, historias, tareas, entregables, actividades de testing y Definition of Done. Detalle en docs/scrum/03-sprints-and-ceremonies.md.")

H1("20. Ceremonias Scrum")
T(["Ceremonia", "Frecuencia", "Duración"], [
    ["Sprint Planning", "Inicio de sprint", "1 h"],
    ["Daily Scrum", "Diaria en trabajo activo", "15 min"],
    ["Sprint Review", "Fin de sprint", "30 min"],
    ["Sprint Retrospective", "Fin de sprint", "30 min"],
    ["Backlog Refinement", "Semanal", "45 min"],
])

H1("21. Arquitectura del software")
P("Arquitectura modular en capas sobre Next.js App Router:")
B("Presentación: páginas y componentes React (src/app, src/components) con Tailwind CSS.")
B("API: Route Handlers en src/app/api que delegan en servicios.")
B("Dominio: servicios por módulo en src/server/services (auth, barbershop, appointment, payment, admin).")
B("Persistencia: Prisma ORM sobre PostgreSQL.")
B("Seguridad: hash bcrypt, sesión firmada con jose en cookie httpOnly, verificación de rol en servidor y proxy de rutas.")
B("Integraciones: Stripe (checkout/webhook/verify) y Google Maps con degradación elegante.")

H1("22. Diseño de la base de datos")
P("Entidades principales: User (roles), Barbershop, Barber, Service, BarbershopImage, BusinessHour, AppointmentSlot, Appointment, Payment. Relaciones: una barbería tiene servicios, barberos, horarios, slots, citas e imágenes; una cita referencia slot, servicio, barbero, cliente y pago.")

H1("23. Diagrama entidad-relación")
P("El diagrama ER se deriva de prisma/schema.prisma: User 1—0..1 Barbershop (owner), Barbershop 1—N Service/Barber/BusinessHour/AppointmentSlot/Appointment/BarbershopImage, Appointment 1—1 Payment, AppointmentSlot 1—0..1 Appointment. Restricciones clave: User.email único, Barbershop.slug único, AppointmentSlot único por (barberId, serviceId, date, startTime), Appointment.slotId único.")

H1("24. Módulos de la aplicación")
B("Módulo de autenticación: registro, login, logout, sesión, perfil, RBAC.")
B("Módulo de descubrimiento: listado con filtros, haversine, mapa, detalle.")
B("Módulo de barbería: CRUD de negocio, servicios, barberos, horarios, imágenes, slots.")
B("Módulo de citas: disponibilidad, creación transaccional, cancelación, listados.")
B("Módulo de pagos: checkout Stripe, webhook, verify, estados.")
B("Módulo de administración: estadísticas, usuarios, barberías, citas.")

H1("25. Plan de pruebas")
P("Plan completo en docs/testing/plan.md: 15 requisitos funcionales (RF-001 a RF-015), 7 no funcionales (RNF-001 a RNF-007), tipos de prueba, plantilla de casos y calendario.")

H1("26. Plantillas de casos de prueba")
P("Se definió una plantilla estándar (ID, requisito, historia, precondiciones, datos, pasos, esperado, real, estado, evidencia, tester, fecha) y 13 casos principales en docs/testing/test-cases.md.")

H1("27. Estrategia de pruebas automatizadas")
P("Vitest + React Testing Library para unitarias; Playwright para E2E de los flujos críticos (landing, auth, búsqueda, detalle, login). Los resultados reales se documentan en docs/testing/results.md sin fabricar datos.")

H1("28. Ejecución de pruebas")
T(["Suite", "Comando", "Resultado"], [
    ["Unitarias (Vitest)", "npm run test", "10/10 passed"],
    ["E2E (Playwright)", "npx playwright test", "6/6 passed"],
    ["TypeScript", "npx tsc --noEmit", "0 errores"],
    ["Build", "npm run build", "Exitoso"],
    ["API manual", "curl/python", "Reserva OK, conflicto 409, checkout sin Stripe 503"],
])

H1("29. Resultados de ejecución de pruebas")
P("Todas las pruebas automatizadas ejecutadas pasaron. Los flujos de pago con Stripe y mapa con API key real quedan pendientes de credenciales externas; el comportamiento sin credenciales está verificado (503 controlado / fallback). Detalle en docs/testing/results.md.")

H1("30. Evidencia de implementación")
B("Repositorio Git con historial de commits y ramas por feature.")
B("Migración Prisma aplicada (20261209181656_init) y seed con 3 barberías reales.")
B("Salidas reales de Vitest (10 pass) y Playwright (6 pass).")
B("Verificación manual de reserva y conflicto (HTTP 409) contra la API en ejecución.")
B("Capturas de pantalla E2E generadas por Playwright ante fallos (no hubo fallos en la ejecución final).")

H1("31. Conclusiones")
P("BarberGo cumple el objetivo de digitalizar descubrimiento, reserva y pago de citas de barbería con una arquitectura mantenible, validaciones robustas y prevención real de conflictos. La metodología Scrum se aplicó de forma documentada aunque el equipo sea individual. Las pruebas automatizadas cubren los flujos principales y los resultados son reales.")

H1("32. Recomendaciones")
B("Configurar llaves reales de Stripe test y Google Maps antes de la entrega final.")
B("Ampliar cobertura E2E al flujo completo de pago cuando haya credenciales.")
B("Agregar notificaciones por email/SMS y reseñas en versiones futuras.")
B("Migrar imágenes a un storage gestionado (Vercel Blob / S3).")
B("Desplegar en Vercel con PostgreSQL administrado para la demo final.")

H1("33. Bibliografía")
B("Documentación oficial de Next.js 16 (nextjs.org/docs).")
B("Documentación de Prisma ORM y PostgreSQL.")
B("Documentación de Stripe (Checkout, webhooks).")
B("Documentación de Google Maps JavaScript API.")
B("Guía de Scrum.org — The Scrum Guide.")
B("Material del curso Programación III — ITLA.")

H1("34. Repositorio y gestión del proyecto")
B("Repositorio: [URL DEL REPOSITORIO GITHUB — completar al publicar].")
B("Tablero de proyecto: [URL JIRA/AZURE DEVOPS — completar al crearlo].")
B("Ramas: main, develop, feature/*, test/automated-testing.")
B("Documentación Scrum: docs/scrum/. Plan de pruebas: docs/testing/.")

# ---------------------------------------------------------------------------
# DOCX generation
# ---------------------------------------------------------------------------

def add_page_number(paragraph):
    run = paragraph.add_run()
    fld_char1 = OxmlElement('w:fldChar'); fld_char1.set(qn('w:fldCharType'), 'begin')
    instr = OxmlElement('w:instrText'); instr.set(qn('xml:space'), 'preserve'); instr.text = 'PAGE'
    fld_char2 = OxmlElement('w:fldChar'); fld_char2.set(qn('w:fldCharType'), 'end')
    run._r.append(fld_char1); run._r.append(instr); run._r.append(fld_char2)

def build_docx(path):
    doc = Document()
    # Base style: Calibri 11, single spacing
    style = doc.styles['Normal']
    style.font.name = 'Calibri'
    style.font.size = Pt(11)
    pf = style.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.SINGLE
    pf.space_after = Pt(6)

    for section in SECTIONS:
        kind = section[0]
        if kind == "cover":
            data = section[1]
            for _ in range(6): doc.add_paragraph()
            t = doc.add_paragraph(); t.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = t.add_run(data["title"]); r.bold = True; r.font.size = Pt(36); r.font.name = 'Calibri Light'
            s = doc.add_paragraph(); s.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = s.add_run(data["subtitle"]); r.font.size = Pt(16); r.font.name = 'Calibri Light'
            for _ in range(4): doc.add_paragraph()
            for label, value in data["fields"]:
                p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                p.add_run(f"{label}: ").bold = True
                p.add_run(value)
            doc.add_page_break()
            continue
        if kind == "h1":
            h = doc.add_heading(level=1)
            run = h.add_run(section[1])
            run.font.name = 'Calibri Light'; run.font.size = Pt(16); run.bold = True
            h.paragraph_format.page_break_before = True
            continue
        if kind == "h2":
            h = doc.add_heading(level=2)
            run = h.add_run(section[1])
            run.font.name = 'Calibri Light'; run.font.size = Pt(13); run.bold = True
            continue
        if kind == "p":
            p = doc.add_paragraph(section[1])
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            continue
        if kind == "bullet":
            doc.add_paragraph(section[1], style='List Bullet')
            continue
        if kind == "table":
            _, headers, rows = section
            table = doc.add_table(rows=1 + len(rows), cols=len(headers))
            table.style = 'Table Grid'
            table.alignment = WD_TABLE_ALIGNMENT.CENTER
            for j, htext in enumerate(headers):
                cell = table.rows[0].cells[j]
                cell.text = htext
                for pr in cell.paragraphs[0].runs: pr.bold = True
            for i, row in enumerate(rows, start=1):
                for j, val in enumerate(row):
                    table.rows[i].cells[j].text = str(val)
            doc.add_paragraph()
            continue

    # Footer with page number
    footer = doc.sections[0].footer
    fp = footer.paragraphs[0]
    fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
    fp.add_run("Página ")
    add_page_number(fp)
    doc.save(path)

# ---------------------------------------------------------------------------
# PDF generation (reportlab)
# ---------------------------------------------------------------------------

def build_pdf(path):
    from reportlab.lib.pagesizes import letter
    from reportlab.lib.units import inch
    from reportlab.lib import colors
    from reportlab.lib.styles import ParagraphStyle
    from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY
    from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                    TableStyle, PageBreak)
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont
    from reportlab.lib.fonts import addMapping

    # Try to register Calibri-like font; fall back to Helvetica
    font_name = 'Helvetica'
    font_light = 'Helvetica-Bold'
    try:
        windir = os.environ.get('WINDIR', r'C:\Windows')
        calibri = os.path.join(windir, 'Fonts', 'calibri.ttf')
        calibrib = os.path.join(windir, 'Fonts', 'calibrib.ttf')
        if os.path.exists(calibri):
            pdfmetrics.registerFont(TTFont('Calibri', calibri))
            pdfmetrics.registerFont(TTFont('Calibri-Bold', calibrib))
            font_name, font_light = 'Calibri', 'Calibri-Bold'
    except Exception:
        pass

    styles = {
        'body': ParagraphStyle('body', fontName=font_name, fontSize=11, leading=14,
                               alignment=TA_JUSTIFY, spaceAfter=6),
        'h1': ParagraphStyle('h1', fontName=font_light, fontSize=16, leading=20,
                             spaceBefore=18, spaceAfter=10, textColor=colors.HexColor('#1c1917')),
        'h2': ParagraphStyle('h2', fontName=font_light, fontSize=13, leading=16,
                             spaceBefore=12, spaceAfter=6, textColor=colors.HexColor('#1c1917')),
        'bullet': ParagraphStyle('bullet', fontName=font_name, fontSize=11, leading=14,
                                 leftIndent=18, bulletIndent=6, spaceAfter=3),
        'title': ParagraphStyle('title', fontName=font_light, fontSize=34, leading=40,
                                alignment=TA_CENTER, spaceAfter=12),
        'subtitle': ParagraphStyle('subtitle', fontName=font_name, fontSize=14, leading=18,
                                   alignment=TA_CENTER, spaceAfter=24),
        'coverfield': ParagraphStyle('coverfield', fontName=font_name, fontSize=12,
                                     leading=18, alignment=TA_CENTER, spaceAfter=8),
        'cell': ParagraphStyle('cell', fontName=font_name, fontSize=9, leading=11),
        'cellh': ParagraphStyle('cellh', fontName=font_light, fontSize=9, leading=11),
    }

    story = []

    def esc(t):
        return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

    # Cover
    cover = next(s for s in SECTIONS if s[0] == 'cover')[1]
    for _ in range(5): story.append(Spacer(1, 0.4*inch))
    story.append(Paragraph(esc(cover['title']), styles['title']))
    story.append(Paragraph(esc(cover['subtitle']), styles['subtitle']))
    for _ in range(3): story.append(Spacer(1, 0.3*inch))
    story.append(Paragraph(esc(cover['institution']), styles['coverfield']))
    story.append(Paragraph(esc(cover['course']), styles['coverfield']))
    for _ in range(2): story.append(Spacer(1, 0.3*inch))
    for label, value in cover['fields']:
        story.append(Paragraph(f"<b>{esc(label)}:</b> {esc(value)}", styles['coverfield']))
    story.append(PageBreak())

    # TOC (static list of H1 sections)
    story.append(Paragraph("Tabla de contenido", styles['h1']))
    toc_num = 0
    for s in SECTIONS:
        if s[0] == 'h1':
            toc_num += 1
            story.append(Paragraph(f"{toc_num}. {esc(s[1])}", styles['body']))
    story.append(PageBreak())

    for s in SECTIONS:
        kind = s[0]
        if kind in ('cover',):
            continue
        if kind == 'h1':
            story.append(Paragraph(esc(s[1]), styles['h1']))
        elif kind == 'h2':
            story.append(Paragraph(esc(s[1]), styles['h2']))
        elif kind == 'p':
            story.append(Paragraph(esc(s[1]), styles['body']))
        elif kind == 'bullet':
            story.append(Paragraph('• ' + esc(s[1]), styles['bullet']))
        elif kind == 'table':
            _, headers, rows = s
            data = [[Paragraph(esc(h), styles['cellh']) for h in headers]]
            for row in rows:
                data.append([Paragraph(esc(str(v)), styles['cell']) for v in row])
            ncols = len(headers)
            avail = 7.0 * inch
            colw = [avail / ncols] * ncols
            tbl = Table(data, colWidths=colw, repeatRows=1)
            tbl.setStyle(TableStyle([
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#a8a29e')),
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f5f5f4')),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('LEFTPADDING', (0, 0), (-1, -1), 4),
                ('RIGHTPADDING', (0, 0), (-1, -1), 4),
                ('TOPPADDING', (0, 0), (-1, -1), 3),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
            ]))
            story.append(tbl)
            story.append(Spacer(1, 8))

    def footer(canvas, doc_):
        canvas.saveState()
        canvas.setFont(font_name, 9)
        canvas.drawCentredString(letter[0]/2, 0.5*inch, f"Página {doc_.page}")
        canvas.restoreState()

    doc = SimpleDocTemplate(path, pagesize=letter,
                            leftMargin=1*inch, rightMargin=1*inch,
                            topMargin=1*inch, bottomMargin=1*inch,
                            title="BarberGo — Informe Final")
    doc.build(story, onFirstPage=footer, onLaterPages=footer)

if __name__ == '__main__':
    docx_path = os.path.join(OUT_DIR, "BarberGo_Informe_Final.docx")
    pdf_path = os.path.join(OUT_DIR, "BarberGo_Informe_Final.pdf")
    build_docx(docx_path)
    build_pdf(pdf_path)
    print("DOCX:", docx_path)
    print("PDF :", pdf_path)
