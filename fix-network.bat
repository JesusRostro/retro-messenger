@echo off
echo 🔧 ARREGLO DE RED PARA ANDROID
echo ========================================
echo.

REM Forzar detener cualquier proceso de Node.js
echo 🔴 Deteniendo procesos anteriores...
taskkill /F /IM node.exe 2>nul

REM Obtener IP de forma más confiable
echo 📡 Obteniendo IP real...
setlocal enabledelayedexpansion
set "ip=