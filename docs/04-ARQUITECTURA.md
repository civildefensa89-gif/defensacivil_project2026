# 04 · Arquitectura — ¿Cómo se organiza el código?

## 1. Vista general

Arquitectura de **tres capas** con dos clientes que consumen la misma API.

```text
┌────────────────────┐   ┌────────────────────┐   ┌──────────────────────┐
│ WEB (React + Vite) │   │ APP (React Native) │   │ FORMULARIO WEB PÚBLICO│
│ Despacho / Admin   │   │ Ciudadano / Personal│  │ (parte de la web)     │
└─────────┬──────────┘   └─────────┬──────────┘   └──────────┬───────────┘
          └────────────────────────┴─────────────────────────┘
                                   │ HTTPS · JSON · JWT
                                   ▼
        ┌──────────────────────────────────────────────────┐
        │ API REST (Node.js + Express)                      │
        │ rutas → controladores → servicios → Prisma        │
        │ middlewares: auth, RBAC, validación, rate limit   │
        │ reportes (PDF/Excel) · tareas programadas (backup)│
        └───────────────┬───────────────────────┬──────────┘
                        ▼                       ▼
              ┌──────────────────┐     ┌────────────────────┐
              │ PostgreSQL       │     │ Backups en la nube │
              └──────────────────┘     └────────────────────┘
```

## 2. Estructura de carpetas

```text
sigdc/
├── AGENTS.md
├── docs/                      # estos documentos
├── marca/                     # logo y paleta
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/            # variables de entorno, CORS, constantes
│   │   ├── routes/            # definición de rutas
│   │   ├── controllers/       # reciben la petición y responden
│   │   ├── services/          # lógica de negocio
│   │   ├── middlewares/       # auth, rbac, validar, límites, errores
│   │   ├── validators/        # esquemas Zod
│   │   ├── reports/           # generación de PDF y Excel
│   │   ├── jobs/              # backups programados
│   │   ├── utils/             # cifrado, códigos, fechas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── .env.example
├── web/
│   ├── src/
│   │   ├── api/               # cliente Axios y funciones por recurso
│   │   ├── components/        # botones, tarjetas, tablas, formularios
│   │   ├── pages/             # una carpeta por pantalla
│   │   ├── context/           # sesión del usuario
│   │   ├── hooks/
│   │   ├── routes/            # rutas y protección por rol
│   │   ├── styles/            # tokens de la identidad
│   │   └── utils/
│   └── index.html
└── movil/
    ├── src/
    │   ├── api/
    │   ├── components/
    │   ├── screens/
    │   ├── navigation/
    │   ├── storage/           # SecureStore y cola de envío
    │   ├── theme/             # colores y tipografías
    │   └── hooks/
    └── app.json
```

## 3. Función de cada parte

| Parte | Función |
|---|---|
| `routes/` | Define URLs y encadena middlewares y controlador |
| `controllers/` | Lee la petición, llama al servicio y devuelve la respuesta; sin lógica de negocio |
| `services/` | Reglas de negocio, transacciones y acceso a datos con Prisma |
| `middlewares/` | Autenticación JWT, permisos por rol, validación, límites de frecuencia y manejo de errores |
| `validators/` | Esquemas Zod de entrada |
| `reports/` | Planilla de guardia, informe estadístico y ficha de siniestro |
| `jobs/` | Backup diario y semanal programado |
| `utils/` | Cifrado de campos, generación de códigos y número de acta |
| `web/pages/` | Pantallas de la web de gestión y del formulario público |
| `movil/screens/` | Pantallas de la app |

## 4. Endpoints principales

| Método y ruta | Descripción | Acceso |
|---|---|---|
| `POST /api/auth/login` | Iniciar sesión | Público |
| `GET /api/auth/me` | Datos de la sesión | Personal |
| `GET, POST /api/usuarios` | Listar y crear usuarios | ADMIN |
| `PATCH /api/usuarios/:id` | Editar o desactivar | ADMIN |
| `GET, POST /api/tipos-evento` | Catálogo de eventos | Personal, ADMIN |
| `GET, POST /api/intervenciones` | Listar, buscar y crear actas | Personal |
| `GET, PATCH /api/intervenciones/:id` | Ver y editar un acta | Según permisos |
| `POST /api/intervenciones/:id/cerrar` | Cerrar acta | DESPACHO, ADMIN |
| `POST /api/intervenciones/:id/personas-asistidas` | Agregar persona asistida | Personal |
| `POST /api/publico/solicitudes` | Enviar alerta (app o web) | Público con límites |
| `GET /api/publico/solicitudes/:codigo` | Consultar estado por código | Público con límites |
| `GET, POST /api/solicitudes` | Bandeja y carga manual | DESPACHO, ADMIN |
| `PATCH /api/solicitudes/:id/estado` | Cambiar estado o descartar | DESPACHO, ADMIN |
| `POST /api/solicitudes/:id/convertir-en-acta` | Generar acta vinculada | DESPACHO, ADMIN |
| `GET, POST, DELETE /api/bloqueos` | Gestionar bloqueos | ADMIN |
| `GET /api/reportes/planilla-guardia` | PDF de guardia | DESPACHO, ADMIN |
| `GET /api/reportes/informe` | Informe PDF o Excel | DESPACHO, ADMIN |
| `GET /api/reportes/estadisticas` | Datos para gráficos | DESPACHO, ADMIN |
| `GET /api/intervenciones/:id/ficha` | Ficha de siniestro en PDF | DESPACHO, ADMIN |
| `GET /api/auditoria` · `GET /api/backups` | Registros del sistema | ADMIN |
| `GET /api/salud` | Estado del servicio | Público |

## 5. Flujo de una alerta ciudadana

```text
1. Ciudadano completa la alerta en la app (o en la web)
2. La app comprueba la conexión → si no hay, avisa y ofrece cola o SMS
3. POST /api/publico/solicitudes  (límite de envíos, validación, bloqueos)
4. La API guarda la solicitud en estado RECIBIDA y devuelve un código
5. Despacho la ve en la bandeja, la pasa a EN_VERIFICACION y verifica
6. CONFIRMADA → se convierte en acta · DESCARTADA → se registra el motivo
7. Al cerrarse el acta, la solicitud pasa a ATENDIDA
```

## 6. Reglas de arquitectura

- Los controladores **no** contienen lógica de negocio ni consultas.
- Los permisos se validan siempre en el servidor, nunca solo en la interfaz.
- La URL de la API es configurable por entorno en la web y en la app.
- Las respuestas de error usan un formato único (ver `07-CONVENCIONES.md`).
