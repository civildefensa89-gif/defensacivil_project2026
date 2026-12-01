# Restaurar una copia de respaldo (RF28)

> `docs/10-SEGURIDAD.md` §8 + `PROMPTS-IA` Prompt 16. **`no inventar`.** **No poner `DATABASE_URL`, `BACKUP_CIFRADO_CLAVE`, ni credenciales de Google Drive en logs/chat/git.** Backups **cifrados ANTES de salir del servidor**; clave `BACKUP_CIFRADO_CLAVE` (fallback `CLAVE_CIFRADO_DATOS`); **no subir secretos**.

## Qué se guarda
- Archivo `sigdc-YYYY-MM-DD.sql.enc` = `pg_dump` (no-owner, no-acl) **cifrado AES-256-GCM** `enc:v1:<iv>:<tag>:<ciphertext>`.
- `backups_log` `tipo` `DIARIO|SEMANAL`, `resultado` `OK|ERROR`, `detalle`.
- **Google Drive** off-server `BACKUP_DESTINO_CREDENCIALES` (service account; `no inventar`; no ejecutar sin credenciales reales).
- **Retención 7 diarias + 4 semanales** (no borra `backups_log` auditoría; `no inventar`).

## Probar una restauración completa
1. Tener la **clave** `BACKUP_CIFRADO_CLAVE` y `DATABASE_URL` de una **base de prueba separada** (NO producción).
2. **Descifrar** el `.sql.enc`:
   ```bash
   # script helper (ver `backend/scripts/restaurar-backup.mjs`)
   node backend/scripts/restaurar-backup.mjs <archivo.sql.enc> <salida.sql>
   ```
3. **Restaurar** `psql` a una base **nueva vacía** `sigdc_restore_test`:
   ```bash
   createdb sigdc_restore_test
   psql "postgresql://USER:PASS@HOST:5432/sigdc_restore_test" -f salida.sql
   ```
4. **Verificar** `prisma migrate status`, `prisma db pull`, `prisma studio`, conteos `usuarios/tipos_evento/intervenciones`, `backups_log`, `_prisma_migrations`; `npm test`. **`no inventar`.** 
5. **Reversión:** `dropdb sigdc_restore_test`. 

`scripts/restaurar-backup.mjs` + `docs/restaurar-backup.md`. **`no secretos`.** 
