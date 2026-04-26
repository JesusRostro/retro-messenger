@echo off
echo 🔧 CONFIGURANDO RED PARA RETRO MESSENGER
echo ========================================
echo.

REM Obtener la IP actual
echo 📡 Detectando configuración de red...
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr /R /C:"Direcci�n IPv4"') do (
    set IP=%%i
    goto :found_ip
)
:found_ip
echo ✅ IP detectada: %IP%
echo.

REM Mostrar información de conexión
echo 🌐 INFORMACIÓN DE CONEXIÓN:
echo ========================================
echo IP Local: %IP%
echo Puerto: 3000
echo URL completa: http://%IP%:3000
echo.

REM Configurar el firewall
echo 🔒 Configurando firewall...
echo Agregando regla para el puerto 3000...
netsh advfirewall firewall add rule name="Retro Messenger" dir=in action=allow protocol=TCP localport=3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Regla de firewall agregada exitosamente
) else (
    echo ⚠️  La regla de firewall ya existe o hubo un error
)
echo.

REM Verificar si el puerto está en uso
echo 🔍 Verificando puerto 3000...
netstat -an | findstr ":3000" >nul
if %errorlevel% equ 0 (
    echo ⚠️  El puerto 3000 está actualmente en uso
) else (
    echo ✅ El puerto 3000 está disponible
)
echo.

REM Instrucciones para Android
echo 📱 PARA DISPOSITIVOS ANDROID:
echo ========================================
echo 1. Asegúrate que tu Android esté conectado a la misma red WiFi
echo 2. Abre el navegador en tu Android
echo 3. Ingresa la URL: http://%IP%:3000
echo 4. Si no funciona, prueba: http://[TU-IP]:3000
echo    Ejemplo: http://192.168.1.100:3000
echo.
echo 🔄 Si aún no funciona:
echo - Reinicia el servidor Retro Messenger
echo - Verifica que el WiFi esté activo en ambos dispositivos
echo - Prueba desactivando el firewall temporalmente
echo.

REM Guardar información en archivo
echo %date% %time% > network-info.txt
echo IP: %IP% >> network-info.txt
echo URL: http://%IP%:3000 >> network-info.txt
echo ✅ Información guardada en network-info.txt
echo.

echo Presiona cualquier tecla para salir...
pause >nul