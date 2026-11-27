# Identidad de marca — SIG-DC

> **Estado:** la paleta sale del logo institucional de **Defensa Civil – Municipio Tinogasta** (colores medidos sobre la imagen). Las tipografías son una propuesta pendiente de confirmación. Si algo cambia, actualizar este archivo, `06-DISENO-UI.md` y `marca/paleta.json` a la vez.

## 1. Esencia

| Elemento | Definición |
|---|---|
| **Nombre** | SIG-DC (Sistema de Intervenciones y Gestión de Defensa Civil) |
| **Significado** | «SIG» remite a *Sistema Integrado de Gestión*; «DC» a *Defensa Civil*, las mismas iniciales del logo institucional. Se lee «sig-de-ce». |
| **Eslogan** | Cada alerta cuenta, cada acta queda. |
| **Misión** | Digitalizar el registro de las intervenciones de Defensa Civil de Tinogasta y abrir un canal simple para que la comunidad pida ayuda, de modo que ninguna información se pierda y cada alerta se atienda a tiempo. |
| **Visión** | Ser la herramienta de gestión de emergencias que Defensa Civil use todos los días y en la que la comunidad confíe. |
| **Personalidad** | Confiable, serena, clara, cercana y responsable. |
| **Público** | Personal de Defensa Civil (uso diario, formación técnica básica) y vecinos del Departamento Tinogasta (uso ocasional y bajo estrés). |

## 2. Logo

El sistema usa el **logo institucional de Defensa Civil – Municipio Tinogasta**: un círculo naranja con borde azul, el mapa del departamento en tono arena, un triángulo azul y las letras «DC» en rojo.

| Versión | Archivo en `marca/` | Uso | Estado |
|---|---|---|---|
| Principal (color) | `logo-principal.png` | Portada, login, informes | ✔ disponible (fondo blanco) |
| Ícono | `logo-icono.png` | Favicon, ícono de la app | ✔ disponible (fondo transparente) |
| Monocromo (grises) | `logo-monocromo.png` | Planillas PDF en blanco y negro | ✔ disponible |
| Horizontal | `logo-horizontal.png` | Encabezado de la web | - [ ] pendiente (logo + texto «SIG-DC») |
| Vectorial | `logo-principal.svg` | Escalado sin pérdida | - [ ] pendiente (pedir el original al Municipio) |

**Reglas de uso**

- Dejar alrededor del logo un espacio libre equivalente a la altura de la letra «D».
- No deformarlo, rotarlo ni cambiarle los colores.
- Tamaño mínimo en pantalla: 40 px de ancho. Por debajo de 96 px, usar solo el ícono (el texto del logo deja de leerse).
- Sobre fondos oscuros, ubicarlo dentro de un círculo o un recuadro blanco.
- Usarlo con autorización de la Dirección de Defensa Civil (ver pendientes).

## 3. Paleta de colores

### Colores tomados del logo

| Rol | Nombre | HEX | Dónde está en el logo | Uso en el sistema |
|---|---|---|---|---|
| Acento | Naranja Defensa Civil | `#F29D0F` | Fondo del círculo | Ítem activo, resaltados, íconos (**siempre con texto oscuro**, nunca blanco) |
| Azul de marca | Azul Tinogasta | `#0E7FBB` | Borde y triángulo | Ilustraciones, bordes, íconos grandes |
| Azul claro | Cielo | `#84C0DA` | Centro del triángulo | Fondos decorativos |
| Arena | Mapa | `#F8CE86` | Mapa del departamento | Avisos suaves y fondos destacados |
| Rojo de marca | Rojo emergencia | `#EC3237` | Letras «DC» | Íconos y títulos grandes (≥ 24 px) |
| Secundario / Texto | Gris carbón | `#28282A` | Texto «DEFENSA CIVIL» | Texto principal, barra lateral, pie |

### Colores derivados para la interfaz

El azul y el rojo del logo no alcanzan el contraste de 4,5:1 con texto blanco, así que para botones, enlaces y errores se usan versiones apenas más oscuras:

| Rol | Nombre | HEX | Derivado de | Uso |
|---|---|---|---|---|
| Primario | Azul de acción | `#0A6597` | Azul Tinogasta | Botones principales, enlaces, información |
| Azul suave | Fondo azulado | `#EAF4FA` | Cielo | Fondos de secciones y filas destacadas |
| Error / alerta urgente | Rojo de acción | `#C8242B` | Rojo emergencia | Botón «Enviar alerta», errores, anular o descartar |
| Fondo | Gris muy claro | `#F8FAFC` | Neutro | Fondo de pantallas |
| Superficie | Blanco | `#FFFFFF` | Neutro | Tarjetas, formularios, tablas |
| Texto suave | Gris medio | `#54565B` | Gris carbón | Etiquetas y ayudas |

### Colores semánticos (no están en el logo)

| Rol | HEX | Uso |
|---|---|---|
| Éxito | `#15803D` | Atendida, operación correcta |
| Advertencia | `#B45309` | En verificación, avisos |
| Neutro de estado | `#6B7280` | Descartada, inactivo |

### Contrastes verificados (WCAG)

| Combinación | Contraste | Resultado |
|---|---|---|
| Blanco sobre Primario `#0A6597` | 6,32 : 1 | ✔ cumple |
| Blanco sobre Rojo de acción `#C8242B` | 5,61 : 1 | ✔ cumple |
| Blanco sobre Gris carbón `#28282A` | 14,71 : 1 | ✔ cumple |
| Texto `#28282A` sobre Fondo `#F8FAFC` | 14,06 : 1 | ✔ cumple |
| Texto suave `#54565B` sobre blanco | 7,34 : 1 | ✔ cumple |
| Texto `#28282A` sobre Naranja `#F29D0F` | 6,73 : 1 | ✔ cumple |
| Texto `#28282A` sobre Arena `#F8CE86` | 9,92 : 1 | ✔ cumple |
| Blanco sobre Éxito, Advertencia y Neutro | 5,02 / 5,02 / 4,83 : 1 | ✔ cumple |
| Blanco sobre Naranja `#F29D0F` | 2,19 : 1 | ✖ **no usar** |
| Blanco sobre Azul del logo `#0E7FBB` | 4,40 : 1 | ✖ solo texto grande |
| Blanco sobre Rojo del logo `#EC3237` | 4,14 : 1 | ✖ solo texto grande |

## 4. Tipografías

El texto del logo parece una sans geométrica tipo **Montserrat**, así que se mantiene esa familia para los títulos y se combina con una tipografía neutra para el texto corrido.

| Uso | Tipografía | Pesos | Alternativa |
|---|---|---|---|
| Títulos y botones | **Montserrat** | 600 y 700 | `system-ui`, `sans-serif` |
| Texto, formularios y tablas | **Roboto** | 400 y 500 | `system-ui`, `sans-serif` |

Ambas son de Google Fonts, gratuitas y disponibles para web y Expo. Pares alternativos evaluados: Montserrat + Open Sans (más redondeada) y Poppins + Inter (más moderna). Se eligió Montserrat + Roboto por coherencia con el logo y porque Roboto es la tipografía nativa de Android.

## 5. Tono de voz

**Principios:** claro antes que técnico, calmo en situaciones de estrés, frases cortas y verbos de acción. Se habla de «vos».

| Situación | Sí | No |
|---|---|---|
| Alerta enviada | «Recibimos tu alerta. Tu código es **SOL-4F7K9P**.» | «La solicitud ha sido procesada exitosamente.» |
| Sin conexión | «Tu alerta **no se envió**. Llamá al 911 o al [TELEFONO_DEFENSA_CIVIL].» | «Error de red 503.» |
| Falsa alarma | «Las falsas alarmas ponen en riesgo a otras personas.» | «Usted será sancionado.» |
| Error de formulario | «Falta indicar dónde ocurre la emergencia.» | «Campo inválido.» |

## 6. Pendientes

- [x] Cargar el logo en `marca/` y extraer los colores.
- [x] Definir la paleta con contrastes verificados.
- [ ] Confirmar o cambiar el par de tipografías.
- [ ] Pedir a la Dirección autorización para usar el logo y, si existe, el archivo vectorial.
- [ ] Crear la versión horizontal del logo con el nombre «SIG-DC».
- [ ] Confirmar el eslogan con la Dirección de Defensa Civil.
- [ ] Cargar el teléfono oficial de Defensa Civil en la configuración (`[TELEFONO_DEFENSA_CIVIL]`).
