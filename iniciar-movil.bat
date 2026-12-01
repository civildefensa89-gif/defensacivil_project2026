@echo off
setlocal
REM ============================================================
REM  SIG-DC - Iniciar app movil (React Native + Expo, Windows)
REM  - npm install en movil\ si falta node_modules
REM  - crea movil\.env desde .env.example si no existe (NO pisa, NO sube secretos)
REM  - npx expo start   (Metro: 'a' Android, 'i' iOS, 'w' web, QR Expo Go)
REM  Requiere: backend corriendo (npm run dev :3000) y EXPO_PUBLIC_API_URL correcto.
REM  Celular fisico: EXPO_PUBLIC_API_URL=http://<TU-IP-LAN>:3000 ; backend URL_WEB_PERMITIDA acorde; HTTPS en prod.
REM  EXPO_PUBLIC_* son publicos. NINGUN secreto en la app. No `expo-secure-store` keys aca.
REM ============================================================

set "ROOT=%~dp0"
set "MOVIL=%ROOT%movil"

if not exist "%MOVIL%" ( echo No existe "%MOVIL%". & pause & endlocal & exit /b 1 )

cd /d "%MOVIL%"

echo.
echo ============================================
echo  SIG-DC - iniciando app movil (Expo)
echo ============================================
echo.

if not exist node_modules (
    echo [1] npm install en movil...
    call npm install
) else (
    echo [1] node_modules OK
)

if not exist .env if exist .env.example (
    copy /Y .env.example .env >nul
    echo [2] movil\.env creado desde .env.example - REVISA EXPO_PUBLIC_API_URL ...
)

echo [3] npx expo start ...
echo     'a' Android  'i' iOS  'w' web  (o escanea el QR con Expo Go)
echo     backend: http://localhost:3000  (o http://TU-IP-LAN:3000 en celular)
echo.
call npx expo start

pause
endlocal
