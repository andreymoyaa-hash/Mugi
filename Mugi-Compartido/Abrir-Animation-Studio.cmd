@echo off
set "DIR=%~dp0academia-2d\herramientas\animation-studio"
node "%DIR%\actualizar.cjs"
if errorlevel 1 (
 echo No se actualizaron los sprites. Se abrira la ultima copia disponible.
 pause
)
start "" "%DIR%\index.html"
