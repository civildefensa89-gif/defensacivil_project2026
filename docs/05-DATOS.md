# 05 · Datos — ¿Qué información guarda?

Motor: **PostgreSQL**, gestionado con **Prisma**. Tablas y campos en `snake_case` y en español. Los identificadores son `UUID`. Todas las fechas se guardan en UTC.

**Campos cifrados (`_enc`):** se cifran en la aplicación con AES-256-GCM antes de guardarse. Ver `10-SEGURIDAD.md`.

## 1. Enumeraciones

| Enum | Valores |
|---|---|
| `rol` | `ADMIN`, `DESPACHO`, `OPERADOR` |
| `estado_intervencion` | `ABIERTA`, `CERRADA`, `ANULADA` |
| `estado_solicitud` | `RECIBIDA`, `EN_VERIFICACION`, `CONFIRMADA`, `DESCARTADA`, `ATENDIDA` |
| `tipo_emergencia` | `ACCIDENTE_VIAL`, `INCENDIO`, `CLIMATICO`, `ARBOL_CAIDO`, `RESCATE_PERSONA`, `VECTORES`, `OTRO` |
| `canal_origen` | `APP`, `WEB`, `LLAMADA`, `RADIO` |
| `prioridad` | `BAJA`, `MEDIA`, `ALTA` |
| `tipo_bloqueo` | `DISPOSITIVO`, `TELEFONO` |

## 2. Tablas

### `usuarios`

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `nombre` | texto | obligatorio | Nombre |
| `apellido` | texto | obligatorio | Apellido |
| `dni` | texto | único | DNI del agente |
| `usuario` | texto | único | Nombre de usuario para el login |
| `clave_hash` | texto | obligatorio | Hash bcrypt de la contraseña |
| `rol` | `rol` | obligatorio | Rol del usuario |
| `activo` | booleano | por defecto `true` | Baja lógica |
| `creado_en` | fecha y hora | automático | Alta |
| `ultimo_acceso` | fecha y hora | opcional | Último inicio de sesión |

### `tipos_evento`

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `nombre` | texto | único | Ejemplo: «Accidente vial» |
| `activo` | booleano | por defecto `true` | Permite ocultar tipos sin borrarlos |

### `intervenciones` (actas)

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `numero_acta` | texto | único | Correlativo anual, ejemplo `2026-0001` |
| `fecha_hora` | fecha y hora | obligatorio | Momento del hecho |
| `tipo_evento_id` | UUID | FK a `tipos_evento` | Tipo de evento |
| `descripcion` | texto | obligatorio | Relato del operativo |
| `localidad` | texto | obligatorio | Localidad o paraje |
| `direccion_referencia` | texto | opcional | Calle o referencia |
| `latitud` | decimal | opcional | Coordenada GPS |
| `longitud` | decimal | opcional | Coordenada GPS |
| `estado` | `estado_intervencion` | por defecto `ABIERTA` | Estado del acta |
| `motivo_anulacion` | texto | opcional | Obligatorio si está anulada |
| `solicitud_id` | UUID | FK opcional, único | Solicitud que la originó |
| `registrado_por` | UUID | FK a `usuarios` | Quién la cargó |
| `canal_registro` | texto | `WEB` o `MOVIL` | Desde dónde se cargó |
| `creado_en` / `actualizado_en` | fecha y hora | automáticos | Control de cambios |

### `intervencion_personal`

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `intervencion_id` | UUID | FK, PK compuesta | Acta |
| `usuario_id` | UUID | FK, PK compuesta | Agente interviniente |
| `funcion` | texto | opcional | Ejemplo: «Jefe de grupo» |

### `personas_asistidas` (datos sensibles)

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `intervencion_id` | UUID | FK | Acta |
| `nombre_enc` | texto | cifrado | Nombre completo |
| `dni_enc` | texto | cifrado, opcional | DNI |
| `edad` | entero | opcional | Edad aproximada |
| `estado_salud_enc` | texto | cifrado, opcional | Estado de salud |
| `observaciones_enc` | texto | cifrado, opcional | Observaciones |
| `derivado_a` | texto | opcional | Destino de la derivación |

### `solicitudes_ciudadanas`

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `codigo_seguimiento` | texto | único | Código aleatorio, ejemplo `SOL-4F7K9P` |
| `nombre_enc` | texto | cifrado | Nombre de quien avisa |
| `telefono_enc` | texto | cifrado | Teléfono de contacto |
| `telefono_hash` | texto | índice | Hash con clave para detectar reincidencia |
| `dispositivo_hash` | texto | índice, opcional | Hash del identificador del dispositivo |
| `tipo_emergencia` | `tipo_emergencia` | obligatorio | Tipo elegido |
| `descripcion` | texto | obligatorio | Texto breve |
| `localidad` | texto | opcional | Localidad |
| `direccion` | texto | opcional | Dirección o referencia |
| `latitud` / `longitud` | decimal | opcionales | Ubicación del aviso |
| `hay_personas_en_riesgo` | booleano | por defecto `false` | Marca de urgencia |
| `prioridad` | `prioridad` | por defecto `MEDIA` | La ajusta Despacho |
| `estado` | `estado_solicitud` | por defecto `RECIBIDA` | Estado del flujo |
| `motivo_descarte` | texto | opcional | Obligatorio si está descartada |
| `canal_origen` | `canal_origen` | obligatorio | Cómo llegó |
| `verificado_por` | UUID | FK opcional | Agente que verificó |
| `verificado_en` | fecha y hora | opcional | Momento de la verificación |
| `creado_en` | fecha y hora | automático | Recepción |

### `bloqueos`

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | UUID | PK | Identificador |
| `tipo` | `tipo_bloqueo` | obligatorio | Dispositivo o teléfono |
| `valor_hash` | texto | índice | Hash del dato bloqueado |
| `motivo` | texto | obligatorio | Razón |
| `vigente_hasta` | fecha y hora | opcional | Vacío = permanente |
| `creado_por` | UUID | FK a `usuarios` | Quién lo aplicó |
| `creado_en` | fecha y hora | automático | Alta |

### `auditoria`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | UUID | Identificador |
| `fecha` | fecha y hora | Momento de la acción |
| `usuario_id` | UUID opcional | Quién actuó (vacío si fue el sistema o un ciudadano) |
| `accion` | texto | Ejemplo: `ACTA_CREADA`, `SOLICITUD_DESCARTADA` |
| `entidad` y `entidad_id` | texto y UUID | Sobre qué registro |
| `detalle` | JSON | Cambios, **sin datos sensibles descifrados** |

### `backups_log`

| Campo | Tipo | Descripción |
|---|---|---|
| `id` | UUID | Identificador |
| `fecha` | fecha y hora | Momento de ejecución |
| `tipo` | texto | `DIARIO` o `SEMANAL` |
| `resultado` | texto | `OK` o `ERROR` |
| `detalle` | texto | Tamaño o mensaje de error |

## 3. Relaciones

```text
usuarios 1──N intervenciones            (registrado_por)
usuarios N──N intervenciones            (intervencion_personal)
tipos_evento 1──N intervenciones
intervenciones 1──N personas_asistidas
solicitudes_ciudadanas 1──0..1 intervenciones
usuarios 1──N solicitudes_ciudadanas    (verificado_por)
usuarios 1──N bloqueos                  (creado_por)
usuarios 1──N auditoria
```

## 4. Ejemplos de datos (ficticios)

```json
{
  "intervencion": {
    "numero_acta": "2026-0001",
    "fecha_hora": "2026-03-14T18:30:00Z",
    "tipo_evento": "Accidente vial",
    "descripcion": "Vuelco de un vehículo en ruta; se asiste a dos ocupantes.",
    "localidad": "Tinogasta",
    "latitud": -28.0000,
    "longitud": -67.5000,
    "estado": "ABIERTA",
    "canal_registro": "WEB"
  },
  "persona_asistida": {
    "nombre_enc": "enc:v1:9f2c…",
    "edad": 35,
    "estado_salud_enc": "enc:v1:a41b…",
    "derivado_a": "Servicio de salud local"
  }
}
```

```sql
-- Ejemplo de solicitud recibida desde la app (los campos _enc llegan cifrados)
INSERT INTO solicitudes_ciudadanas
  (codigo_seguimiento, tipo_emergencia, descripcion, hay_personas_en_riesgo,
   estado, canal_origen)
VALUES
  ('SOL-4F7K9P', 'ARBOL_CAIDO', 'Árbol caído sobre la calzada', false,
   'RECIBIDA', 'APP');
```

## 5. Datos iniciales (seed)

- [ ] Un usuario `ADMIN` inicial, con contraseña temporal que se cambia en el primer ingreso.
- [ ] Tipos de evento: Accidente vial, Búsqueda y rescate, Asistencia climática, Control de vectores, Incendio, Otro.
