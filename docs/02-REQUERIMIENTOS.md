# 02 · Requerimientos — ¿Qué tiene que hacer?

**Prioridad:** **Alta** = imprescindible para el MVP · **Media** = importante · **Baja** = deseable si hay tiempo.
**Incremento:** 1 (semanas 1 a 3) · 2 (semanas 4 a 6) · 3 (semanas 7 a 8).

## 1. Roles

| Rol | Quién es | Cuenta |
|---|---|---|
| `ADMIN` | Administrador / Director | Sí |
| `DESPACHO` | Personal de mesa de entrada | Sí |
| `OPERADOR` | Operador de guardia | Sí |
| `CIUDADANO` | Vecino que envía una alerta | **No** (anónimo, identificado por teléfono y dispositivo) |

## 2. Requerimientos funcionales (RF)

### Usuarios y seguridad

| ID | Requerimiento | Descripción | Rol | Prioridad | Inc. |
|---|---|---|---|---|---|
| RF01 | Inicio de sesión | Login del personal con usuario y contraseña; entrega de JWT | Personal | Alta | 1 |
| RF02 | Gestión de usuarios | Alta, edición y baja lógica de usuarios y roles | ADMIN | Alta | 1 |
| RF03 | Control de acceso por rol | Cada endpoint y pantalla valida el rol en el servidor | Todos | Alta | 1 |
| RF04 | Auditoría | Registrar quién hizo qué y cuándo en actas, solicitudes y usuarios | Sistema | Alta | 1 |

### Registro Único de Intervenciones (Propuesta 1)

| ID | Requerimiento | Descripción | Rol | Prioridad | Inc. |
|---|---|---|---|---|---|
| RF05 | Registrar acta | Fecha y hora, tipo de evento, descripción, localidad, ubicación (GPS o manual) y personal interviniente | DESPACHO, OPERADOR | Alta | 1 |
| RF06 | Número de acta automático | Correlativo por año (ejemplo `2026-0001`) | Sistema | Alta | 1 |
| RF07 | Personas asistidas | Cargar datos de personas atendidas (se guardan cifrados) | DESPACHO, OPERADOR | Alta | 1 |
| RF08 | Editar y cerrar acta | Modificar un acta abierta y cerrarla; anular con motivo, sin borrado físico | DESPACHO, ADMIN | Alta | 1 |
| RF09 | Tipos de evento parametrizables | Catálogo editable (accidente vial, rescate, climático, vectores, otro) | ADMIN | Media | 1 |
| RF10 | Listado de actas | Ver actas ordenadas por fecha, con paginación | Personal | Alta | 1 |

### Solicitudes ciudadanas (Propuesta 2)

| ID | Requerimiento | Descripción | Rol | Prioridad | Inc. |
|---|---|---|---|---|---|
| RF11 | Enviar alerta desde la app | Tipo de emergencia, descripción, ubicación, nombre, teléfono y «hay personas en riesgo» | CIUDADANO | Alta | 2 |
| RF12 | Formulario web público | Mismo envío desde navegador, con CAPTCHA | CIUDADANO | Media | 2 |
| RF13 | Código de seguimiento | Entregar un código y permitir consultar solo el estado | CIUDADANO | Media | 2 |
| RF14 | Bandeja de solicitudes | Lista ordenada por urgencia y fecha, con filtros y actualización periódica | DESPACHO, ADMIN | Alta | 2 |
| RF15 | Flujo de estados | `RECIBIDA → EN_VERIFICACION → CONFIRMADA o DESCARTADA → ATENDIDA`; el descarte exige motivo | DESPACHO | Alta | 2 |
| RF16 | Convertir en acta | Crear un acta desde una solicitud confirmada y vincularlas | DESPACHO | Alta | 2 |
| RF17 | Carga manual de solicitudes | Registrar pedidos recibidos por llamada o radio, indicando el canal | DESPACHO | Media | 2 |
| RF18 | Anti-abuso | Límite de envíos por dispositivo y por hora, y bloqueo temporal o permanente | ADMIN | Media | 2 |
| RF19 | Aviso sin conexión | Si no hay internet, informar que la alerta **no se envió** y mostrar teléfonos de emergencia | CIUDADANO | Alta | 2 |
| RF20 | Cola de envío pendiente | Guardar la alerta en el celular y enviarla al volver la señal | CIUDADANO | Media | 3 |
| RF21 | SMS prearmado | Abrir el SMS con el texto y las coordenadas cuando no hay datos móviles | CIUDADANO | Media | 3 |
| RF22 | Agrupar alertas duplicadas | Sugerir alertas cercanas en tiempo y lugar como posibles duplicados | DESPACHO | Baja | 3 |

### Búsqueda, reportes y respaldos

| ID | Requerimiento | Descripción | Rol | Prioridad | Inc. |
|---|---|---|---|---|---|
| RF23 | Buscador histórico | Filtros por fecha, tipo de evento, localidad, estado y operador | Personal | Alta | 3 |
| RF24 | Planilla diario de guardia | PDF con las intervenciones de una fecha y franja horaria | DESPACHO, ADMIN | Alta | 3 |
| RF25 | Informe estadístico | Mensual y anual, con gráficos, en PDF y Excel | ADMIN, DESPACHO | Alta | 3 |
| RF26 | Ficha de siniestro o rescate | PDF individual para requerimientos judiciales o policiales | ADMIN, DESPACHO | Media | 3 |
| RF27 | Panel de estadísticas | Gráficos en la web, incluido el porcentaje de alertas falsas | ADMIN | Media | 3 |
| RF28 | Respaldos automáticos | Backup diario y semanal a la nube, con bitácora del resultado | Sistema, ADMIN | Alta | 3 |
| RF29 | Acta desde el celular | El personal inicia sesión en la app y registra un acta | OPERADOR, DESPACHO | Media | 3 |

## 3. Permisos por rol

| Acción | ADMIN | DESPACHO | OPERADOR | CIUDADANO |
|---|---|---|---|---|
| Iniciar sesión | ✔ | ✔ | ✔ | — |
| Gestionar usuarios y bloqueos | ✔ | ✖ | ✖ | ✖ |
| Crear y editar actas | ✔ | ✔ | ✔ (propias) | ✖ |
| Anular actas | ✔ | ✔ | ✖ | ✖ |
| Ver personas asistidas (datos sensibles) | ✔ | ✔ | Solo sus actas | ✖ |
| Gestionar bandeja de solicitudes | ✔ | ✔ | Solo lectura | ✖ |
| Enviar alerta | — | — | — | ✔ |
| Reportes y estadísticas | ✔ | ✔ | ✖ | ✖ |
| Ver auditoría y backups | ✔ | ✖ | ✖ | ✖ |

## 4. Requerimientos no funcionales (RNF)

| ID | Requerimiento | Criterio |
|---|---|---|
| RNF01 | Protección de datos personales | Cumplir la Ley 25.326; cifrar datos sensibles; aplicar Privacy by Design |
| RNF02 | Respaldos | Copia diaria y semanal automática fuera del servidor |
| RNF03 | Usabilidad | Interfaz simple, responsive y usable por personal sin formación técnica |
| RNF04 | Rendimiento (objetivo) | Consultas habituales en menos de 2 segundos con conexión estándar |
| RNF05 | Disponibilidad (objetivo) | 99 % durante el horario de operación |
| RNF06 | Compatibilidad | Chrome, Edge y Firefox actuales; Android con la versión mínima que soporte Expo |
| RNF07 | Seguridad | HTTPS, contraseñas con bcrypt, validación de entradas y límites de frecuencia |
| RNF08 | Auditabilidad | Toda modificación relevante queda registrada |
| RNF09 | Conexión débil | Envío de alertas livianas (sin adjuntos obligatorios) |
| RNF10 | Mantenibilidad | Convenciones de `07-CONVENCIONES.md` y pruebas básicas de la API |

## 5. Trazabilidad con los documentos de las materias

| Contenido | Pasantías (TP3 y TP4) | Seminario (Etapas 1 a 3) |
|---|---|---|
| Actas digitales y GPS | Propuesta 1 y Ficha | RF2 |
| Solicitudes ciudadanas | Propuesta 2 | RF3 |
| Buscador con filtros | Ficha (Incremento 2) | No figuraba (se agrega, RF23) |
| Reportes PDF y Excel | Ficha (Incremento 3) | RF5 y sección 5 |
| Repositorio y backups | Propuesta 3 | RF4 y RNF2 (se reduce a RF28) |
| Roles | Guardia y Administrador | Admin, Despacho, Operador, Ciudadano |

## 6. Criterios de aceptación del MVP (Incremento 1)

- [ ] Un usuario con rol `DESPACHO` inicia sesión y registra un acta con número automático.
- [ ] El acta queda guardada con ubicación y personal interviniente.
- [ ] Un `OPERADOR` no puede ver ni editar actas ajenas.
- [ ] Los datos de personas asistidas se guardan cifrados en la base.
- [ ] Cada cambio queda en la auditoría.
