@echo off
powershell.exe -NoProfile -File "%~dp0Servidor-Asagao-v03.ps1"
if errorlevel 1 (
 echo No se pudo iniciar el servidor de Asagao v03 en el puerto 8130.
 pause
) else (
 start "" "http://127.0.0.1:8130/index.html"
)
