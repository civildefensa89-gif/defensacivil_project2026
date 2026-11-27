# 07 · Convenciones — ¿Cómo escribimos el código?

## 1. Idioma

| Elemento | Idioma |
|---|---|
| Nombres del dominio (acta, solicitud, intervención, usuario) | Español |
| Términos técnicos (controller, service, middleware, hook, token) | Inglés |
| Comentarios y documentación | Español |
| Textos de interfaz | Español rioplatense («vos») |
| Mensajes de commit | Español |

## 2. Nombres

| Elemento | Convención | Ejemplo |
|---|---|---|
| Componentes React | `PascalCase.jsx` | `FormularioActa.jsx` |
| Hooks | `useXxx.js` | `useSolicitudes.js` |
| Archivos del backend | `camelCase` con sufijo de capa | `intervenciones.controller.js` |
| Variables y funciones | `camelCase` | `crearIntervencion` |
| Constantes | `MAYUSCULAS_CON_GUION_BAJO` | `LIMITE_ALERTAS_POR_HORA` |
| Tablas y campos de la base | `snake_case`, plural en tablas | `solicitudes_ciudadanas` |
| Rutas de la API | `kebab-case`, plural | `/api/tipos-evento` |
| Carpetas | minúsculas | `controllers/` |
| Variables de entorno | `MAYUSCULAS` | `DATABASE_URL` |

## 3. Estilo de código

- JavaScript moderno (ES2022), módulos ES y `async/await`.
- ESLint y Prettier obligatorios; sin errores de lint antes de cada commit.
- Funciones cortas, con una sola responsabilidad.
- Validar entradas con Zod; no confiar en el cliente.
- No dejar `console.log` con datos personales.

```js
// Ejemplo de controlador (sin lógica de negocio)
export async function crearIntervencion(req, res, next) {
  try {
    const datos = intervencionSchema.parse(req.body);
    const acta = await intervencionesService.crear(datos, req.usuario);
    res.status(201).json({ ok: true, datos: acta });
  } catch (error) {
    next(error);
  }
}
```

## 4. Formato de respuestas de la API

```json
// Éxito
{ "ok": true, "datos": { } }

// Error
{ "ok": false, "error": { "codigo": "VALIDACION", "mensaje": "Falta indicar la localidad." } }
```

| Código HTTP | Uso |
|---|---|
| 200 / 201 | Éxito / creado |
| 400 | Datos inválidos |
| 401 | Sin sesión o token inválido |
| 403 | Sin permiso para ese rol |
| 404 | No encontrado |
| 429 | Demasiadas solicitudes |
| 500 | Error interno (sin detalles técnicos al cliente) |

## 5. Fechas y datos

- Se guardan en UTC y se muestran en la zona `America/Argentina/Catamarca`, formato `dd/mm/aaaa HH:mm`.
- Coordenadas con 6 decimales como máximo.
- Números de acta con formato `AAAA-NNNN`.

## 6. Git

**Ramas**

| Rama | Uso |
|---|---|
| `main` | Versión estable de cada incremento |
| `develop` | Integración diaria |
| `feature/rfXX-descripcion` | Una por requerimiento, ejemplo `feature/rf05-registrar-acta` |

**Commits** (Conventional Commits en español)

```text
tipo(alcance): descripción breve en infinitivo

feat(actas): agregar formulario de nueva acta
fix(auth): corregir expiración del token
docs(seguridad): actualizar política de backups
refactor(solicitudes): separar lógica de estados
test(api): agregar pruebas de login
chore(deps): actualizar dependencias
```

Tipos permitidos: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `style`.

## 7. Pruebas

- Pruebas básicas de la API con Jest y Supertest para login, permisos y creación de actas.
- Cada requerimiento de prioridad Alta tiene al menos una prueba o un caso manual documentado.

## 8. Lista de verificación antes de integrar

- [ ] Lint sin errores
- [ ] Permisos validados en el servidor
- [ ] Sin secretos ni datos reales en el código
- [ ] Documentos de `docs/` actualizados si cambió algo
- [ ] Casilla tildada en `08-TAREAS.md`
