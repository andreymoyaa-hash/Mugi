@echo off
powershell.exe -NoProfile -File "%~dp0Servidor-Mugi.ps1"
if errorlevel 1 (
 start "" "%~dp0Mugi-Sumi-v06.html"
) else (
 start "" "http://127.0.0.1:8127/paso10.html"
)
