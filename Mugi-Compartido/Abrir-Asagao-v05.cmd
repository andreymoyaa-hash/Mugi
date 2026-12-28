@echo off
cd /d "%~dp0pruebas\asagao-jugable-v05"
powershell.exe -NoProfile -Command "try { $null=Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8133/js/tinta-v04.js -TimeoutSec 2 } catch { Start-Process python.exe -ArgumentList '-m http.server 8133 --bind 127.0.0.1' -WindowStyle Hidden; Start-Sleep -Milliseconds 1200 }"
start "" "http://127.0.0.1:8133/index.html"

