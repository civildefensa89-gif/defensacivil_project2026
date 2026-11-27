# 03 · Tecnologías — ¿Con qué lo construimos?

> Usar las versiones **LTS o estables vigentes al iniciar el proyecto** y fijarlas en cada `package.json`.

## 1. Stack elegido

| Capa | Tecnología | Motivo |
|---|---|---|
| **Web de gestión** | React + Vite + Tailwind CSS | Interfaces dinámicas y formularios ágiles para las PC de Despacho; Tailwind agiliza aplicar la identidad visual |
| **App móvil** | React Native con Expo | Un solo código para Android; reutiliza el conocimiento de React; acceso a GPS, almacenamiento seguro y SMS |
| **Backend (API)** | Node.js + Express | API REST ligera, mismo lenguaje (JavaScript) en toda la solución |
| **Base de datos** | PostgreSQL | Relacional, transaccional, gratuita y con soporte geográfico futuro (PostGIS) |
| **ORM** | Prisma | Modelo tipado, migraciones y menos errores de SQL |
| **Autenticación** | JWT + bcrypt | Sesiones sin estado y contraseñas con hash |
| **Validación** | Zod | Mismas reglas de entrada en API y clientes |
| **Reportes** | PDFKit y SheetJS (`xlsx`) | Generación de PDF y Excel desde el backend |
| **Gráficos** | Recharts | Gráficos para el panel y los informes web |
| **Anti-abuso** | `express-rate-limit` y Cloudflare Turnstile | Límite de frecuencia y CAPTCHA gratuito en el formulario público |
| **Repositorio** | GitHub | Control de versiones, ramas y respaldo del código |
| **Publicación (MVP)** | Backend y PostgreSQL en un servicio en la nube; web en hosting estático | A confirmar con la Dirección y el Municipio; la web y la app deben apuntar a una URL configurable |
| **Backups** | `pg_dump` programado y subida a Google Drive | Costo bajo y cuenta ya conocida por la institución |
| **IA de desarrollo** | Asistente de IA para programar (por ejemplo Claude), guiado por `AGENTS.md` | Acelera la implementación siguiendo estas especificaciones |

## 2. Librerías principales por proyecto

| Proyecto | Librerías |
|---|---|
| `backend` | `express`, `@prisma/client`, `jsonwebtoken`, `bcrypt`, `zod`, `helmet`, `cors`, `express-rate-limit`, `pdfkit`, `xlsx`, `node-cron`, `dotenv` |
| `web` | `react`, `react-router-dom`, `axios`, `recharts`, `tailwindcss` |
| `movil` | `expo`, `react-navigation`, `expo-location`, `expo-secure-store`, `expo-sms`, `@react-native-community/netinfo`, `axios` |

## 3. Opciones evaluadas y descartadas

| Opción | Motivo del descarte |
|---|---|
| Python (FastAPI o Django) o PHP en el backend | Obligaría a usar dos lenguajes; el equipo ya domina JavaScript |
| MySQL | PostgreSQL ofrece mejor soporte de datos geográficos y tipos de datos |
| Solo PWA para ciudadanos | Se prefirió app nativa por GPS y experiencia móvil; el formulario web queda como alternativa sin instalación |
| Google Drive u OneDrive como repositorio completo | Se reduce la Propuesta 3 a respaldos automáticos |

## 4. Variables de configuración

Los valores concretos viven en archivos `.env` (nunca en el repositorio). Ver `10-SEGURIDAD.md`.

```bash
# Ejemplo de ejecución local
node --version        # versión LTS vigente
npm run dev           # backend en http://localhost:3000
```

## 5. Decisiones pendientes

- [ ] Elegir proveedor de alojamiento del backend y la base de datos.
- [ ] Confirmar la cuenta de Google Drive para los backups.
- [ ] Confirmar si habrá dominio propio para el formulario público.
