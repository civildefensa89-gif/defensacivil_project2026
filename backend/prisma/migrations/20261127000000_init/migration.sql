-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "rol" AS ENUM ('ADMIN', 'DESPACHO', 'OPERADOR');

-- CreateEnum
CREATE TYPE "estado_intervencion" AS ENUM ('ABIERTA', 'CERRADA', 'ANULADA');

-- CreateEnum
CREATE TYPE "estado_solicitud" AS ENUM ('RECIBIDA', 'EN_VERIFICACION', 'CONFIRMADA', 'DESCARTADA', 'ATENDIDA');

-- CreateEnum
CREATE TYPE "tipo_emergencia" AS ENUM ('ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO');

-- CreateEnum
CREATE TYPE "canal_origen" AS ENUM ('APP', 'WEB', 'LLAMADA', 'RADIO');

-- CreateEnum
CREATE TYPE "prioridad" AS ENUM ('BAJA', 'MEDIA', 'ALTA');

-- CreateEnum
CREATE TYPE "tipo_bloqueo" AS ENUM ('DISPOSITIVO', 'TELEFONO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "clave_hash" TEXT NOT NULL,
    "rol" "rol" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ultimo_acceso" TIMESTAMP(3),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tipos_evento" (
    "id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "tipos_evento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "intervenciones" (
    "id" UUID NOT NULL,
    "numero_acta" TEXT NOT NULL,
    "fecha_hora" TIMESTAMP(3) NOT NULL,
    "tipo_evento_id" UUID NOT NULL,
    "descripcion" TEXT NOT NULL,
    "localidad" TEXT NOT NULL,
    "direccion_referencia" TEXT,
    "latitud" DECIMAL(65,30),
    "longitud" DECIMAL(65,30),
    "estado" "estado_intervencion" NOT NULL DEFAULT 'ABIERTA',
    "motivo_anulacion" TEXT,
    "solicitud_id" UUID,
    "registrado_por" UUID NOT NULL,
    "canal_registro" TEXT NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "intervenciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "intervencion_personal" (
    "intervencion_id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "funcion" TEXT,

    CONSTRAINT "intervencion_personal_pkey" PRIMARY KEY ("intervencion_id","usuario_id")
);

-- CreateTable
CREATE TABLE "personas_asistidas" (
    "id" UUID NOT NULL,
    "intervencion_id" UUID NOT NULL,
    "nombre_enc" TEXT NOT NULL,
    "dni_enc" TEXT,
    "edad" INTEGER,
    "estado_salud_enc" TEXT,
    "observaciones_enc" TEXT,
    "derivado_a" TEXT,

    CONSTRAINT "personas_asistidas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "solicitudes_ciudadanas" (
    "id" UUID NOT NULL,
    "codigo_seguimiento" TEXT NOT NULL,
    "nombre_enc" TEXT NOT NULL,
    "telefono_enc" TEXT NOT NULL,
    "telefono_hash" TEXT NOT NULL,
    "dispositivo_hash" TEXT,
    "tipo_emergencia" "tipo_emergencia" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "localidad" TEXT,
    "direccion" TEXT,
    "latitud" DECIMAL(65,30),
    "longitud" DECIMAL(65,30),
    "hay_personas_en_riesgo" BOOLEAN NOT NULL DEFAULT false,
    "prioridad" "prioridad" NOT NULL DEFAULT 'MEDIA',
    "estado" "estado_solicitud" NOT NULL DEFAULT 'RECIBIDA',
    "motivo_descarte" TEXT,
    "canal_origen" "canal_origen" NOT NULL,
    "verificado_por" UUID,
    "verificado_en" TIMESTAMP(3),
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "solicitudes_ciudadanas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bloqueos" (
    "id" UUID NOT NULL,
    "tipo" "tipo_bloqueo" NOT NULL,
    "valor_hash" TEXT NOT NULL,
    "motivo" TEXT NOT NULL,
    "vigente_hasta" TIMESTAMP(3),
    "creado_por" UUID NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bloqueos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "auditoria" (
    "id" UUID NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "usuario_id" UUID,
    "accion" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidad_id" UUID NOT NULL,
    "detalle" JSONB,

    CONSTRAINT "auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "backups_log" (
    "id" UUID NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "tipo" TEXT NOT NULL,
    "resultado" TEXT NOT NULL,
    "detalle" TEXT,

    CONSTRAINT "backups_log_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_dni_key" ON "usuarios"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_usuario_key" ON "usuarios"("usuario");

-- CreateIndex
CREATE UNIQUE INDEX "tipos_evento_nombre_key" ON "tipos_evento"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "intervenciones_numero_acta_key" ON "intervenciones"("numero_acta");

-- CreateIndex
CREATE UNIQUE INDEX "intervenciones_solicitud_id_key" ON "intervenciones"("solicitud_id");

-- CreateIndex
CREATE UNIQUE INDEX "solicitudes_ciudadanas_codigo_seguimiento_key" ON "solicitudes_ciudadanas"("codigo_seguimiento");

-- CreateIndex
CREATE INDEX "solicitudes_ciudadanas_telefono_hash_idx" ON "solicitudes_ciudadanas"("telefono_hash");

-- CreateIndex
CREATE INDEX "solicitudes_ciudadanas_dispositivo_hash_idx" ON "solicitudes_ciudadanas"("dispositivo_hash");

-- CreateIndex
CREATE INDEX "bloqueos_valor_hash_idx" ON "bloqueos"("valor_hash");

-- AddForeignKey
ALTER TABLE "intervenciones" ADD CONSTRAINT "intervenciones_tipo_evento_id_fkey" FOREIGN KEY ("tipo_evento_id") REFERENCES "tipos_evento"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "intervenciones" ADD CONSTRAINT "intervenciones_registrado_por_fkey" FOREIGN KEY ("registrado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "intervenciones" ADD CONSTRAINT "intervenciones_solicitud_id_fkey" FOREIGN KEY ("solicitud_id") REFERENCES "solicitudes_ciudadanas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "intervencion_personal" ADD CONSTRAINT "intervencion_personal_intervencion_id_fkey" FOREIGN KEY ("intervencion_id") REFERENCES "intervenciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "intervencion_personal" ADD CONSTRAINT "intervencion_personal_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "personas_asistidas" ADD CONSTRAINT "personas_asistidas_intervencion_id_fkey" FOREIGN KEY ("intervencion_id") REFERENCES "intervenciones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "solicitudes_ciudadanas" ADD CONSTRAINT "solicitudes_ciudadanas_verificado_por_fkey" FOREIGN KEY ("verificado_por") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bloqueos" ADD CONSTRAINT "bloqueos_creado_por_fkey" FOREIGN KEY ("creado_por") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "auditoria" ADD CONSTRAINT "auditoria_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Restricciones condicionales (docs/05-DATOS.md): motivo obligatorio si anulada/descartada; canal_registro WEB|MOVIL.
ALTER TABLE "intervenciones" ADD CONSTRAINT "chk_motivo_anulacion" CHECK ("estado" <> 'ANULADA' OR "motivo_anulacion" IS NOT NULL);
ALTER TABLE "intervenciones" ADD CONSTRAINT "chk_canal_registro" CHECK ("canal_registro" IN ('WEB', 'MOVIL'));
ALTER TABLE "solicitudes_ciudadanas" ADD CONSTRAINT "chk_motivo_descarte" CHECK ("estado" <> 'DESCARTADA' OR "motivo_descarte" IS NOT NULL);
