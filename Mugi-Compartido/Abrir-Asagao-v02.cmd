@echo off
powershell.exe -NoProfile -File "%~dp0Servidor-Asagao-v02.ps1"
if errorlevel 1 (
 echo No se pudo iniciar el servidor de Asagao v02 en el puerto 8129.
 pause
) else (
 start "" "http://127.0.0.1:8129/index.html"
)
