# AGENTS.md — Guía para agentes de IA · SIG-DC

> **Leé este archivo primero.** Es el punto de entrada del proyecto. Antes de escribir código, leé los documentos de `docs/` en el orden indicado más abajo.

## 1. Descripción del proyecto

**SIG-DC (Sistema de Intervenciones y Gestión de Defensa Civil)** es un sistema para **Defensa Civil de Tinogasta (Catamarca)**. Reemplaza el libro de actas en papel y ofrece a la comunidad un canal digital para enviar alertas de emergencia.

Tiene tres partes que comparten una misma API:

- **Web de gestión (React):** se usa en las PC de Defensa Civil para registrar actas, gestionar las solicitudes ciudadanas, buscar antecedentes y ver reportes.
- **App móvil (React Native + Expo):** la usan los ciudadanos para enviar alertas. El personal puede iniciar sesión para registrar actas desde el celular.
- **API (Node.js + Express + PostgreSQL):** lógica de negocio, seguridad, reportes y copias de seguridad.

Es un proyecto académico (Pasantías y Seminario, Tecnicatura en Desarrollo de Software, IES Tinogasta) con un usuario real. Se desarrolla en **7 a 8 semanas** con **Prototipado Incremental**.

## 2. Índice de documentación

| Archivo | Pregunta que responde | Léelo cuando… |
|---|---|---|
| `docs/IDENTIDAD-MARCA.md` | ¿Cómo nos vemos y cómo hablamos? | Definas colores, textos o mensajes |
| `docs/01-CONTEXTO.md` | ¿Por qué existe y para quién es? | Empieces cualquier tarea |
| `docs/02-REQUERIMIENTOS.md` | ¿Qué tiene que hacer? | Implementes una funcionalidad |
| `docs/03-TECNOLOGIAS.md` | ¿Con qué lo construimos? | Instales o elijas una librería |
| `docs/04-ARQUITECTURA.md` | ¿Cómo se organiza el código? | Crees archivos, carpetas o endpoints |
| `docs/05-DATOS.md` | ¿Qué información guarda? | Toques la base de datos |
| `docs/06-DISENO-UI.md` | ¿Cómo se ven las pantallas? | Construyas interfaces |
| `docs/07-CONVENCIONES.md` | ¿Cómo escribimos el código? | Escribas o revises código y commits |
| `docs/08-TAREAS.md` | ¿En qué orden lo hacemos? | Elijas la próxima tarea |
| `docs/09-SEO.md` | ¿Cómo nos encuentran en Google? | Trabajes en las páginas públicas |
| `docs/10-SEGURIDAD.md` | ¿Cómo protegemos datos y sistema? | Siempre que haya datos personales, login o permisos |

## 3. Orden de lectura recomendado

1. `01-CONTEXTO.md` y `02-REQUERIMIENTOS.md` (qué y para quién).
2. `03-TECNOLOGIAS.md`, `04-ARQUITECTURA.md` y `05-DATOS.md` (cómo).
3. `07-CONVENCIONES.md` y `10-SEGURIDAD.md` (reglas).
4. `06-DISENO-UI.md` e `IDENTIDAD-MARCA.md` (solo para trabajo visual).
5. `08-TAREAS.md` (qué hacer ahora).

## 4. Reglas generales

### Qué hacer

- Trabajar **un incremento a la vez**, siguiendo `08-TAREAS.md`, y tildar las casillas `- [x]` al terminar.
- Implementar solo lo que figura en `02-REQUERIMIENTOS.md` (usar los códigos RF y RNF).
- Validar **en el servidor** todos los permisos y todos los datos de entrada.
- Respetar nombres, estructura de carpetas y formato de commits de `07-CONVENCIONES.md`.
- Usar los colores y tipografías de `IDENTIDAD-MARCA.md` mediante variables, nunca valores sueltos.
- Escribir textos de interfaz en español rioplatense, claros y breves.
- **Preguntar antes de asumir** cuando algo no esté definido en los documentos.

### Qué no hacer

- No agregar funcionalidades de la sección «No incluye (por ahora)» de `01-CONTEXTO.md`.
- No guardar datos sensibles sin cifrar ni enviarlos al navegador o a la app sin necesidad.
- No poner secretos (claves, tokens, URLs de base de datos) en el código ni en el repositorio.
- No borrar actas de forma física: se anulan con motivo y quedan auditadas.
- No descartar alertas de forma automática: la decisión final siempre la toma una persona.
- No cambiar el stack ni instalar librerías nuevas sin justificarlo y actualizar `03-TECNOLOGIAS.md`.
- No inventar datos de personas reales, marcas ni teléfonos: usar marcadores.

## 5. Jerarquía ante contradicciones

Si dos documentos se contradicen, prevalece el de mayor jerarquía y hay que avisar para corregir el otro:

```text
10-SEGURIDAD  >  02-REQUERIMIENTOS  >  05-DATOS  >  04-ARQUITECTURA  >  03-TECNOLOGIAS  >  resto
```

## 6. Comandos esperados

```bash
# API
cd backend && npm install && npm run dev

# Web de gestión
cd web && npm install && npm run dev

# App móvil
cd movil && npm install && npx expo start
```

## 7. Glosario rápido

| Término | Significado |
|---|---|
| **Acta / intervención** | Registro de un operativo atendido por Defensa Civil |
| **Solicitud / alerta** | Pedido de ayuda enviado por un ciudadano |
| **Despacho** | Área que administra la mesa de entrada y carga las actas |
| **Operador de guardia** | Personal de turno que atiende emergencias |
| **Persona asistida** | Persona atendida en una intervención (dato sensible) |
