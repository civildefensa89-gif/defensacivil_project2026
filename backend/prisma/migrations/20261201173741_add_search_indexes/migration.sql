-- CreateIndex
CREATE INDEX "intervenciones_fecha_hora_idx" ON "intervenciones"("fecha_hora");

-- CreateIndex
CREATE INDEX "intervenciones_tipo_evento_id_idx" ON "intervenciones"("tipo_evento_id");

-- CreateIndex
CREATE INDEX "intervenciones_localidad_idx" ON "intervenciones"("localidad");

-- CreateIndex
CREATE INDEX "intervenciones_estado_idx" ON "intervenciones"("estado");

-- CreateIndex
CREATE INDEX "intervenciones_registrado_por_idx" ON "intervenciones"("registrado_por");
