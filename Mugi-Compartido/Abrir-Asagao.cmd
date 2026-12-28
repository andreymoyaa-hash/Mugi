@echo off
powershell.exe -NoProfile -File "%~dp0Servidor-Asagao.ps1"
if errorlevel 1 (
 echo No se pudo iniciar el servidor de Asagao en el puerto 8128.
 pause
) else (
 start "" "http://127.0.0.1:8128/index.html"
)
