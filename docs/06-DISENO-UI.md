# 06 · Diseño de interfaz — ¿Cómo se ven las pantallas?

> Los colores y las tipografías provienen de `IDENTIDAD-MARCA.md` y del logo de Defensa Civil. **Nunca escribir valores HEX sueltos en los componentes:** usar las variables.

## 1. Pantallas

### Web de gestión (PC de Defensa Civil)

| Pantalla | Ruta | Rol | Contenido |
|---|---|---|---|
| Iniciar sesión | `/login` | Personal | Usuario, contraseña, logo |
| Inicio | `/` | Personal | Resumen: solicitudes pendientes, actas abiertas, accesos rápidos |
| Bandeja de solicitudes | `/solicitudes` | DESPACHO, ADMIN | Lista por urgencia con filtros y estados |
| Detalle de solicitud | `/solicitudes/:id` | DESPACHO, ADMIN | Datos, mapa, verificación, descarte o conversión en acta |
| Actas | `/actas` | Personal | Listado con buscador y filtros |
| Nueva o editar acta | `/actas/nueva`, `/actas/:id/editar` | Personal | Formulario de acta y personas asistidas |
| Detalle de acta | `/actas/:id` | Personal | Datos completos y acciones |
| Reportes | `/reportes` | DESPACHO, ADMIN | Planilla, informes y gráficos |
| Usuarios | `/admin/usuarios` | ADMIN | ABM de usuarios |
| Bloqueos | `/admin/bloqueos` | ADMIN | Dispositivos y teléfonos bloqueados |
| Auditoría y backups | `/admin/sistema` | ADMIN | Registros y estado de respaldos |

### Páginas públicas (web)

| Pantalla | Ruta | Contenido |
|---|---|---|
| Inicio público | `/inicio` | Qué es el sistema y teléfonos de emergencia |
| Enviar alerta | `/alerta` | Formulario con CAPTCHA |
| Consultar estado | `/seguimiento` | Campo para el código y estado actual |

### App móvil

| Pantalla | Quién | Contenido |
|---|---|---|
| Inicio | Ciudadano | Botón grande «Enviar alerta» y teléfonos de emergencia |
| Nueva alerta | Ciudadano | Tipo, ubicación, descripción, datos de contacto y «hay personas en riesgo» |
| Confirmación | Ciudadano | Código de seguimiento |
| Seguimiento | Ciudadano | Estado del pedido |
| Sin conexión | Ciudadano | Aviso «no se envió», cola pendiente y SMS |
| Ingreso del personal | Personal | Acceso discreto desde el menú |
| Nueva acta | Personal | Formulario de acta (Incremento 3) |

## 2. Tokens de diseño

```css
:root {
  /* Interfaz */
  --color-primario: #0A6597;
  --color-secundario: #28282A;
  --color-fondo: #F8FAFC;
  --color-superficie: #FFFFFF;
  --color-azul-suave: #EAF4FA;
  --color-texto: #28282A;
  --color-texto-suave: #54565B;

  /* Colores del logo */
  --color-acento: #F29D0F;
  --color-azul-logo: #0E7FBB;
  --color-azul-claro: #84C0DA;
  --color-arena: #F8CE86;
  --color-rojo-logo: #EC3237;

  /* Estados */
  --color-error: #C8242B;
  --color-exito: #15803D;
  --color-advertencia: #B45309;
  --color-neutro: #6B7280;
  --color-info: #0A6597;

  --fuente-titulos: "Montserrat", system-ui, sans-serif;
  --fuente-texto: "Roboto", system-ui, sans-serif;
  --radio: 8px;
}
```

## 3. Aplicación de la identidad

| Elemento | Regla |
|---|---|
| **Botón primario** | Fondo `--color-primario`, texto blanco, Montserrat 600, radio 8 px, alto mínimo 44 px |
| **Botón «Enviar alerta»** | Fondo `--color-error` (rojo de acción), texto blanco, ancho completo y alto mínimo 56 px |
| **Botón secundario** | Borde y texto `--color-primario`, fondo transparente |
| **Botón de peligro** | Fondo `--color-error`; solo para anular o descartar, con confirmación |
| **Tarjetas** | Fondo `--color-superficie`, borde gris claro, sombra leve, radio 8 px |
| **Avisos informativos** | Fondo `--color-arena` o `--color-azul-suave` con texto `--color-texto` |
| **Formularios** | Etiqueta arriba, ayuda en texto suave, error en `--color-error` debajo del campo |
| **Tablas** | Encabezado en `--color-secundario` con texto blanco, filas alternadas con `--color-azul-suave` |
| **Barra lateral (web)** | Fondo `--color-secundario`, logo en recuadro blanco, ítem activo con borde izquierdo `--color-acento` |
| **Encabezado de la app** | Fondo `--color-acento` con texto `--color-texto` (nunca blanco sobre naranja) |
| **Enlaces** | `--color-primario`, subrayados al pasar el mouse |
| **Logo** | Versiones de `marca/`; ícono solo por debajo de 96 px |

### Colores por estado de solicitud

| Estado | Color | Texto de la etiqueta |
|---|---|---|
| `RECIBIDA` | `--color-info` (azul) | Recibida |
| `EN_VERIFICACION` | `--color-advertencia` | En verificación |
| `CONFIRMADA` | `--color-error` | Confirmada |
| `DESCARTADA` | `--color-neutro` (gris) | Descartada |
| `ATENDIDA` | `--color-exito` | Atendida |

El color nunca es el único indicador: cada etiqueta lleva su texto.

## 4. Bocetos

```text
APP — Inicio                         WEB — Bandeja de solicitudes
┌──────────────────────┐             ┌────────┬──────────────────────────────┐
│  [logo]  SIG-DC      │             │ SIG-DC │ Solicitudes   [filtros ▾]    │
│                      │             │ Inicio ├──────────────────────────────┤
│ ┌──────────────────┐ │             │ Actas  │ ! SOL-4F7K9P  Árbol caído    │
│ │  ENVIAR ALERTA   │ │             │ Solic. │   Recibida · hace 3 min      │
│ └──────────────────┘ │             │ Reportes│  SOL-2B8N1Q  Accidente vial │
│ Si es muy urgente:   │             │ Admin  │   En verificación · 12 min   │
│ 911 · [TEL. DC]      │             │        │                              │
└──────────────────────┘             └────────┴──────────────────────────────┘
```

## 5. Accesibilidad y responsive

- Contraste mínimo 4,5:1 en texto normal.
- Tamaño de fuente base de 16 px; áreas táctiles de al menos 44 px.
- Puntos de corte de la web: 640 px, 1024 px y 1280 px.
- Todo formulario se puede completar solo con teclado.
- Las acciones destructivas piden confirmación.

## 6. Textos de interfaz

Seguir el tono de `IDENTIDAD-MARCA.md`: frases cortas, voz «vos», sin tecnicismos.

- [ ] Revisar los textos de error con el personal de Despacho.
- [x] Paleta definida a partir del logo (contrastes verificados en `IDENTIDAD-MARCA.md`).
