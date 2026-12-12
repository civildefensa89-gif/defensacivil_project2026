@echo off
setlocal
REM ============================================================
REM  SIG-DC - Iniciar proyecto (Windows)
REM  - instala dependencias (npm install) si faltan
REM  - crea backend\.env / web\.env desde .env.example si no existen (NO pisa nada, NO sube secretos)
REM  - prisma generate + migrate deploy + db seed  (requiere PostgreSQL + DATABASE_URL en backend\.env)
REM  - inicia backend :3000 y web :5173 en ventanas nuevas
REM  PostgreSQL debe estar instalado y corriendo. Secretos en .env (no en este .bat).
REM ============================================================

set "ROOT=%~dp0"
cd /d "%ROOT%"

echo.
echo ============================================
echo  SIG-DC - iniciando proyecto
echo ============================================
echo.

REM ---- 1) Dependencias ----
if not exist backend\node_modules (
    echo [1] npm install backend...
    cd /d "%ROOT%backend"
    call npm install
    cd /d "%ROOT%"
) else (
    echo [1] backend node_modules OK
)
if not exist web\node_modules (
    echo [1] npm install web...
    cd /d "%ROOT%web"
    call npm install
    cd /d "%ROOT%"
) else (
    echo [1] web node_modules OK
)

REM ---- 2) .env (no pisa; copia ejemplo si falta) ----
if not exist backend\.env if exist backend\.env.example (
    copy /Y backend\.env.example backend\.env >nul
    echo [2] backend\.env creado desde .env.example - REVISA DATABASE_URL, JWT_SECRET, CLAVE_CIFRADO_DATOS, CLAVE_HASH_BUSQUEDA, ADMIN_USUARIO, ADMIN_CLAVE ...
)
if not exist web\.env if exist web\.env.example (
    copy /Y web\.env.example web\.env >nul
    echo [2] web\.env creado desde .env.example - REVISA VITE_API_URL ...
)

REM ---- 3) Base de datos (PostgreSQL + DATABASE_URL en backend\.env) ----
cd /d "%ROOT%backend"
echo [3] npx prisma generate...
call npx prisma generate
if errorlevel 1 ( echo [3] prisma generate fallo & pause & endlocal & exit /b 1 )
echo [3] npx prisma migrate deploy...   (si falla, revisa que PostgreSQL este corriendo y DATABASE_URL sea correcta)
call npx prisma migrate deploy
if errorlevel 1 ( echo [3] migrate deploy fallo - revisa PostgreSQL y DATABASE_URL en backend\.env & pause & endlocal & exit /b 1 )
echo [3] npx prisma db seed...          (ADMIN_USUARIO/ADMIN_CLAVE/... desde backend\.env; nunca en este archivo)
call npx prisma db seed
if errorlevel 1 ( echo [3] db seed fallo - revisa ADMIN_* / secretos en backend\.env & pause & endlocal & exit /b 1 )
cd /d "%ROOT%"

REM ---- 4) Servidores ----
echo [4] Iniciando backend (:3000) y web (:5173) en ventanas nuevas...
start "SIG-DC Backend" cmd /k "cd /d ""%ROOT%backend"" && npm run dev"
start "SIG-DC Web" cmd /k "cd /d ""%ROOT%web"" && npm run dev"

echo.
echo --------------------------------------------
echo  Backend: http://localhost:3000
echo  Salud:   http://localhost:3000/api/salud
echo  Web:     http://localhost:5173/login
echo  PostgreSQL corriendo; DATABASE_URL + secretos en backend\.env (no se suben; .env no se commitea)
echo --------------------------------------------
echo.
pause
endlocal
