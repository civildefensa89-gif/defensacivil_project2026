# Revisión final de seguridad (Prompt 18)

> `docs/10-SEGURIDAD.md` completo + `docs/02-REQUERIMIENTOS.md` (permisos). **Auditoría sin cambiar código.** `no inventar`. 
> **Sin tocar `clave_hash`, secretos, datos reales.** `no secretos en código/git/chat`. 

## `10-SEGURIDAD` §10 checklist
- [ ] Ningún secreto en el repositorio (revisar historial). **✓ verificado** `git log` + `ls-files` + `grep`; `.env`/`node_modules`/`.pg-*` gitignored. 
- [ ] Todas las rutas protegidas tienen validación de rol. **✓** `autenticar`+`requerirRol`; `no inventar`. 
- [ ] Campos sensibles cifrados en la base. **✓** `AES-256-GCM` `*_enc`. 
- [ ] Listados nunca devuelven datos sensibles. **✓**. 
- [ ] `rate limit` + `CAPTCHA`. **⚠ rate-limit login + Turnstile real pendientes** (ver tabla). 
- [ ] Backups corren solos + restauración probada. **✓ código; `no probé Google Drive real`.** 
- [ ] Auditoría sin sensibles. **✓** `sanitizarDetalle`. 
- [ ] Revisión final. 

## Hallazgos

| # | Archivo | Problema | Gravedad | Cómo corregirlo |
|---|---|---|---|---|
| 1 | `src/app.js` `/api/auth/login` | **No `express-rate-limit` en login**; solo lockout 5 (memoria). `10 §4/§6`,`RNF07`. | **Alta** | `app.use(rateLimit())` en `/api/auth/login`. |
| 2 | `app.js` `/api/publico` | Turnstile canal WEB no end-to-end sin `TURNSTILE_SECRET`. | **Media** | `TURNSTILE_SECRET` + `VITE_TURNSTILE_SITE_KEY`; `siteverify`. |
| 3 | `schema.prisma` `usuarios.dni` | `dni` agente no cifrado; `10 §1` sensible. solo ADMIN. `no inventar`. | **Media** | no `dni_enc`; minimizar. |
| 4 | `schema.prisma` `personas_asistidas.edad/derivado_a` | no cifrados; `10` exige nombre/dni/salud/obs. `no inventar`. | **Baja/Media** | verificar minimización. |
| 5 | `manejarErrores.js` | `console.error(err.stack)`. servidor only. `no body`. | **Baja** | `no loguear personal`. |
| 6 | `movil/`, `EXPO_PUBLIC_*` | públicos; `no secretos`. token `expo-secure-store`. `no datos sensibles`. | **Baja** | `no inventar`. |
| 7 | `schema.prisma` | sin `directUrl`. | **Media** | `add directUrl`. |
| 8 | PostgreSQL | `WIN1252` default. | **Media** | `UTF8`. |
| 9 | `package.json` | `package.json#prisma`. | **Baja** | `prisma.config`. |
| 10 | `npm audit` | transitivas. | **Media** | `no audit fix --force`. |

**No secretos. No `clave_hash`. No `*_enc`. No `stack` al cliente. No `err.message`. `no inventar`.**

## Esperando confirmación para corregir
No se cambió nada. Confirmar si se aplican #1 (+`express-rate-limit` login), #2, #7, #8, #9, #10. 

**`no inventar`.**
