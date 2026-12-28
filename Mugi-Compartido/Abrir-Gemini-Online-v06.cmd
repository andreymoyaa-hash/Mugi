@echo off
cd /d "%~dp0entregas\Gemini-Online-Asagao-v06"
powershell.exe -NoProfile -Command "Get-Content -LiteralPath '.\PROMPT.txt' -Raw -Encoding UTF8 | Set-Clipboard"
if errorlevel 1 start "" notepad.exe PROMPT.txt
start "" explorer.exe "%CD%"
start "" "https://gemini.google.com/app"
