@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$brief = Get-Content -Raw -Encoding UTF8 -LiteralPath 'instrucciones/ASAGAO_GEMINI_01.txt'; agy -i $brief"
pause
