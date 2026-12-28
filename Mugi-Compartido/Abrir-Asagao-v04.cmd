@echo off
cd /d "%~dp0pruebas\asagao-jugable-v04"
powershell.exe -NoProfile -Command "try { $null=Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8132/js/tinta-v04.js -TimeoutSec 2 } catch { Start-Process python.exe -ArgumentList '-m http.server 8132 --bind 127.0.0.1' -WindowStyle Hidden; Start-Sleep -Milliseconds 1200 }"
start "" "http://127.0.0.1:8132/index.html"
