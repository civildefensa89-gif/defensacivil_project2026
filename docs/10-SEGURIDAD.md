# 10 · Seguridad — ¿Cómo protegemos datos y sistema?

Marco legal: **Ley Nacional 25.326 de Protección de Datos Personales**. Principios aplicados: *Privacy by Design*, minimización de datos, acceso por necesidad y registro de auditoría.

## 1. Datos sensibles

| Dato | Dónde está | Clasificación | Protección |
|---|---|---|---|
| Nombre, DNI, estado de salud y observaciones de personas asistidas | `personas_asistidas` | **Muy sensible** | Cifrado AES-256-GCM, acceso restringido, nunca en listados |
| Nombre y teléfono de quien envía una alerta | `solicitudes_ciudadanas` | Sensible | Cifrado; hash con clave para detectar reincidencia |
| Ubicación de las emergencias | `intervenciones`, `solicitudes_ciudadanas` | Sensible | Solo roles autorizados |
| DNI y datos de los agentes | `usuarios` | Sensible | Acceso solo de `ADMIN` |
| Contraseñas | `usuarios.clave_hash` | Crítico | bcrypt (costo 12 o más); nunca se devuelven |
| Descripciones de actas | `intervenciones` | Interno | Acceso por rol |

## 2. Variables de entorno

Nunca se suben al repositorio. Se entrega un `.env.example` con valores de ejemplo.

```bash
# backend/.env.example
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://usuario:clave@localhost:5432/sigdc
JWT_SECRET=cambiar-por-un-valor-largo-y-aleatorio
JWT_EXPIRA_EN=8h
CLAVE_CIFRADO_DATOS=cambiar-por-32-bytes-en-base64
CLAVE_HASH_BUSQUEDA=cambiar-por-otro-valor-aleatorio
TURNSTILE_SECRET=cambiar
BACKUP_DESTINO_CREDENCIALES=ruta-o-valor-secreto
URL_WEB_PERMITIDA=http://localhost:5173
TELEFONO_DEFENSA_CIVIL=[TELEFONO_DEFENSA_CIVIL]
```

## 3. Qué nunca debe llegar al navegador ni a la app

| Elemento | Motivo |
|---|---|
| `JWT_SECRET`, claves de cifrado y de hash | Permitirían falsificar sesiones o descifrar datos |
| `DATABASE_URL` y credenciales de la nube | Acceso directo a la información |
| `clave_hash` de cualquier usuario | Ataque de fuerza bruta |
| Datos de personas asistidas fuera de las pantallas autorizadas | Ley 25.326 |
| Teléfono y nombre completos de otros ciudadanos | Privacidad |
| Mensajes de error técnicos y trazas (`stack`) | Revelan la estructura interna |
| Cualquier clave de servicio en el código de la app móvil | Las apps se pueden descompilar |

El endpoint público de seguimiento devuelve **solo** estado y fecha, nunca datos personales.

## 4. Autenticación y permisos

- Contraseñas con bcrypt; política mínima de 10 caracteres.
- JWT con vencimiento de 8 horas; en la app móvil se guarda en `expo-secure-store`.
- Bloqueo temporal tras 5 intentos fallidos de login.
- Los permisos de `02-REQUERIMIENTOS.md` (sección 3) se validan **en el servidor** en cada petición.
- Un `OPERADOR` solo accede a sus propias actas.
- Baja lógica de usuarios; nunca se reutiliza un usuario dado de baja.

## 5. Validaciones

| Punto | Validación |
|---|---|
| Toda entrada | Esquemas Zod en el servidor; se rechazan campos desconocidos |
| Consultas a la base | Solo con Prisma (consultas parametrizadas); sin SQL concatenado |
| Textos libres | Límite de longitud y escape al mostrarlos (evita XSS) |
| Coordenadas | Rango válido y dentro de la zona de cobertura |
| Teléfono | Formato válido |
| Descarte de solicitud y anulación de acta | Motivo obligatorio |
| Carga de archivos | No se permiten en el MVP |

## 6. Anti-abuso en alertas

| Medida | Valor inicial (ajustable) |
|---|---|
| Alertas por dispositivo | Máximo 3 por hora |
| Alertas por teléfono | Máximo 3 por hora |
| Límite general por IP en rutas públicas | 30 peticiones por minuto |
| CAPTCHA | Solo en el formulario web público |
| Bloqueos | Los aplica `ADMIN`, con motivo y registro de auditoría |

Ninguna alerta se descarta de forma automática.

## 7. Comunicaciones

- Todo el tráfico por **HTTPS**; la API rechaza HTTP en producción.
- Cabeceras de seguridad con `helmet`.
- CORS limitado a los orígenes configurados.
- El teléfono ingresado se verifica por llamada de Despacho, no por el sistema.

## 8. Respaldos

| Elemento | Definición |
|---|---|
| Frecuencia | Diario y semanal |
| Retención inicial | 7 copias diarias y 4 semanales |
| Cifrado | La copia se cifra **antes** de salir del servidor |
| Destino | Almacenamiento en la nube fuera del servidor |
| Registro | Cada ejecución se guarda en `backups_log` |
| Prueba de restauración | Una vez por incremento |

## 9. Derechos de las personas (Ley 25.326)

- Aviso de privacidad visible en el formulario público: qué datos se piden, para qué y quién los guarda.
- Consentimiento al enviar la alerta.
- Procedimiento para que una persona consulte, corrija o pida eliminar sus datos, a definir con la Dirección.
- Evaluar con el Municipio la inscripción de la base de datos ante la autoridad de aplicación.

## 10. Lista de verificación de seguridad

- [ ] Ningún secreto en el repositorio (revisar el historial de commits).
- [ ] Todas las rutas protegidas tienen validación de rol.
- [ ] Los campos sensibles están cifrados en la base.
- [ ] Los listados nunca devuelven datos sensibles.
- [ ] El rate limit y el CAPTCHA están activos.
- [ ] Los backups corren solos y se probó una restauración.
- [ ] La auditoría no guarda datos sensibles descifrados.
- [ ] Revisión final antes de entregar el sistema.
