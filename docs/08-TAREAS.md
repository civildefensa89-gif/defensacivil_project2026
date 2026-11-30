# 08 · Tareas — ¿En qué orden lo hacemos?

> Tildar con `- [x]` a medida que se avanza. Trabajar **un incremento a la vez**. Cada incremento termina con una prueba con el personal de guardia (fase de evaluación del prototipo).

## Etapa 0 · Preparación (antes de la semana 1)

- [ ] Crear el repositorio en GitHub con las carpetas `backend`, `web`, `movil`, `docs` y `marca`.
- [ ] Copiar `AGENTS.md` y `docs/` al repositorio.
- [x] Cargar el logo en `marca/` y definir la paleta definitiva (`IDENTIDAD-MARCA.md`).
- [ ] Pedir a la Dirección autorización para usar el logo y el archivo vectorial, si existe.
- [x] Configurar ESLint, Prettier y las ramas `main` y `develop`.
- [ ] Instalar PostgreSQL local y crear la base de desarrollo.
- [ ] Confirmar con la Dirección el teléfono oficial y los textos de aviso legal.

## Incremento 1 · MVP (semanas 1 a 3)

**Entregable:** reemplazo funcional del libro de actas.

### Backend
- [x] Inicializar Express, Prisma y la conexión a la base.
- [x] Crear el esquema de `05-DATOS.md` y la primera migración.
- [x] Cargar datos iniciales (usuario `ADMIN` y tipos de evento).
- [x] RF01: login con JWT y bcrypt.
- [x] RF03: middleware de permisos por rol.
- [x] RF02: gestión de usuarios.
- [x] RF05, RF06 y RF10: crear y listar actas con número correlativo.
- [x] RF07: personas asistidas con cifrado de campos.
- [ ] RF08 y RF09: editar, cerrar y anular actas; tipos de evento.
- [ ] RF04: auditoría de acciones.
- [ ] Pruebas de login, permisos y creación de actas.

### Web
- [ ] Proyecto Vite con Tailwind y tokens de la identidad.
- [ ] Pantalla de login y rutas protegidas por rol.
- [ ] Listado de actas, formulario de nueva acta y detalle.
- [ ] Administración de usuarios.

### Cierre del incremento
- [ ] Probar con el personal de Despacho y anotar sugerencias.
- [ ] Ajustar formularios y campos según el feedback.

## Incremento 2 (semanas 4 a 6)

**Entregable:** canal ciudadano y bandeja de solicitudes.

- [ ] Backend: RF11, RF13 y endpoints públicos con límites de frecuencia.
- [ ] Backend: RF15 flujo de estados y RF16 conversión en acta.
- [ ] Backend: RF17 carga manual y RF18 bloqueos.
- [ ] Web: RF14 bandeja de solicitudes y detalle con verificación.
- [ ] Web: RF12 formulario público con CAPTCHA y consulta de estado.
- [ ] Web: pantalla de bloqueos para `ADMIN`.
- [ ] Móvil: proyecto Expo con tema de la identidad.
- [ ] Móvil: RF11 pantalla de alerta con ubicación y confirmación con código.
- [ ] Móvil: RF19 detección de conexión y aviso «no se envió».
- [ ] Prueba con Despacho y con algunos vecinos.

## Incremento 3 (semanas 7 a 8)

**Entregable:** búsqueda, reportes, respaldos y mejoras móviles.

- [ ] RF23: buscador histórico con filtros.
- [ ] RF24: planilla diario de guardia en PDF.
- [ ] RF25: informe estadístico en PDF y Excel.
- [ ] RF26: ficha de siniestro en PDF.
- [ ] RF27: panel de estadísticas.
- [ ] RF28: backups diarios y semanales con bitácora.
- [ ] RF20 y RF21: cola de envío y SMS prearmado.
- [ ] RF29: acta desde el celular (si hay tiempo).
- [ ] RF22: alertas duplicadas (solo si sobra tiempo).

## Cierre y documentación

- [ ] Prueba final de seguridad según `10-SEGURIDAD.md`.
- [ ] Manual de usuario para Despacho y guía rápida para ciudadanos.
- [ ] Documentación técnica final.
- [ ] Presentación al tutor institucional y entrega del sistema.

## Entregables académicos

| Documento | Materia | Estado |
|---|---|---|
| Diagnóstico organizacional y tecnológico | Pasantías | - [x] hecho (alinear nombre y alcance) |
| Propuestas técnicas (TP4) | Pasantías | - [ ] corregir Ficha según el alcance real |
| Etapa 1: Requisitos | Seminario | - [ ] actualizar con `02-REQUERIMIENTOS.md` |
| Etapa 2: Metodología | Seminario | - [ ] agregar comparación con otras metodologías |
| Etapa 3: Diseño | Seminario | - [ ] unificar stack y entidades |
| Informe final de Pasantías | Pasantías | - [ ] pendiente |

## Riesgos

| Riesgo | Mitigación |
|---|---|
| El tiempo no alcanza para los dos clientes | Priorizar RF de prioridad Alta; los Media y Bajos se postergan |
| Poca disponibilidad del personal para las pruebas | Acordar fechas fijas de evaluación con el tutor |
| Sin internet en el campo | Aviso claro, teléfonos de emergencia y SMS prearmado |
