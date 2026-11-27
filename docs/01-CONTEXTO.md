# 01 · Contexto — ¿Por qué existe y para quién es?

## 1. Problema

Defensa Civil de Tinogasta atiende emergencias climáticas, accidentes viales, rescates y control de vectores, pero trabaja casi todo en papel. El relevamiento (entrevistas, encuestas a los 12 agentes y observación directa) mostró:

- **Actas en papel:** las intervenciones se anotan a mano en cuadernos y se transcriben a un libro de actas en Despacho. Hay demoras, folios perdidos y no se pueden consultar antecedentes ni sacar estadísticas.
- **Asimetría tecnológica:** hay 20 handies, pero solo 2 computadoras de escritorio, lentas y sin respaldo.
- **Pérdida de información:** el 75 % del personal encuestado sufrió pérdida de archivos o retrasos.
- **Sin canal ciudadano:** los pedidos de la comunidad llegan por llamadas o avisos informales, sin orden, ubicación ni prioridad.
- **Datos sensibles sin protección:** se manejan nombres, DNI, estado de salud y ubicación sin protocolos de resguardo.

## 2. Objetivo

**Objetivo general:** diseñar e implementar un sistema multiplataforma (web y móvil) que digitalice el registro de intervenciones de Defensa Civil Tinogasta y reciba, ordene y priorice las alertas de la comunidad, protegiendo los datos personales según la Ley 25.326.

**Objetivos específicos**

- [ ] Reemplazar el libro de actas físico por un registro digital único, con ubicación GPS.
- [ ] Permitir consultar antecedentes con filtros (fecha, tipo, zona, estado).
- [ ] Recibir alertas ciudadanas desde una app móvil y un formulario web, con verificación humana.
- [ ] Generar automáticamente la planilla de guardia y los informes estadísticos.
- [ ] Respaldar la información de forma automática en la nube.
- [ ] Entregar un MVP funcional en 7 a 8 semanas, validado con el personal de guardia.

## 3. Público

| Tipo | Quiénes | Qué necesitan |
|---|---|---|
| **Administrador / Director** | Dirección General (Martín Carrizo) | Reportes, gestión de usuarios y control |
| **Despacho** | Mesa de entrada y administración | Cargar actas y gestionar la bandeja de solicitudes |
| **Operador de guardia** | Personal de turno y brigadistas | Registrar y consultar intervenciones |
| **Ciudadano** | Vecinos del Departamento Tinogasta | Pedir ayuda rápido, sin cuenta ni formación técnica |

## 4. Productos y servicios

| Módulo | Qué ofrece | Origen |
|---|---|---|
| **Registro Único de Intervenciones** | Actas digitales, personas asistidas, personal interviniente, buscador | Propuesta 1 |
| **Solicitudes Ciudadanas** | App móvil y formulario web de alertas, bandeja y verificación en Despacho | Propuesta 2 |
| **Reportes** | Planilla diario de guardia, informes mensual y anual, ficha de siniestro (PDF y Excel) | Propuestas 1 y 2 |
| **Respaldos** | Copias de seguridad automáticas diarias y semanales en la nube | Propuesta 3 (reducida) |

Costo para el ciudadano: **$ 0**. Costos de infraestructura: a definir con el Municipio (marcador `$ 0` en el MVP).

## 5. Propuesta de valor

Una sola fuente de verdad para toda la actividad de Defensa Civil: menos tiempo en transcripciones, ningún acta perdida, alertas ordenadas por urgencia y estadísticas listas para la Dirección y la Secretaría de Gobierno.

## 6. Metodología y marco académico

Se usa **Prototipado Incremental** (6 fases: comunicación, diseño rápido, construcción del prototipo, evaluación por el usuario, refinamiento e incorporación de módulos, producto final).

| Incremento | Semanas | Contenido principal |
|---|---|---|
| 1 (MVP) | 1 a 3 | API, login, actas en la web |
| 2 | 4 a 6 | App ciudadana, formulario web y bandeja de solicitudes |
| 3 | 7 a 8 | Buscador, reportes, backups y mejoras móviles |

Marco: Pasantías (Prof. Lic. Eugenia Roger) y Seminario (Prof. Chahin Mustafa), Tecnicatura en Desarrollo de Software, IES Tinogasta. Tutor institucional: Martín Carrizo, con los referentes de Operaciones Parra Andrea y Palacios César.

## 7. No incluye (por ahora)

- Seguimiento GPS en tiempo real de vehículos.
- Integración con los handies o con la radio.
- Integración con el 911, Bomberos, Policía o Salud Pública.
- Repositorio documental completo (de la Propuesta 3 solo se hacen los respaldos).
- Modo sin conexión completo para actas (solo cola de envío de alertas ciudadanas).
- Notificaciones push, chat con el ciudadano y mapas de calor.
- Publicación en App Store (los usuarios de iPhone usan el formulario web).
- Recepción automática de SMS, pagos y uso por varios municipios.

## 8. Principio de diseño

El sistema **complementa** al handy y al teléfono, no los reemplaza. Ante una emergencia, la app siempre muestra cómo comunicarse por otros medios.
