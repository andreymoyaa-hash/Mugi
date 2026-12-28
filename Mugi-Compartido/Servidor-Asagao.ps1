$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'pruebas\asagao-jugable-v01'
$url = 'http://127.0.0.1:8128/index.html'
function Test-AsagaoDemo {
 try { return (Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8128/js/escena.js' -TimeoutSec 2).StatusCode -eq 200 } catch { return $false }
}
if (-not (Test-AsagaoDemo)) {
 $null = Start-Process -FilePath (Get-Command python.exe).Source -ArgumentList '-m http.server 8128 --bind 127.0.0.1' -WorkingDirectory $base -WindowStyle Hidden -PassThru
 for ($i=0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 400; if (Test-AsagaoDemo) { break } }
}
if (Test-AsagaoDemo) { Write-Output $url } else { throw 'El servidor de Asagao no responde en 8128' }
