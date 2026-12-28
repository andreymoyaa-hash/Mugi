$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'pruebas\asagao-jugable-v02'
$url = 'http://127.0.0.1:8129/index.html'
function Test-AsagaoV02 {
 try { return (Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8129/js/actores.js' -TimeoutSec 2).StatusCode -eq 200 } catch { return $false }
}
if (-not (Test-AsagaoV02)) {
 $null = Start-Process -FilePath (Get-Command python.exe).Source -ArgumentList '-m http.server 8129 --bind 127.0.0.1' -WorkingDirectory $base -WindowStyle Hidden -PassThru
 for ($i=0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 400; if (Test-AsagaoV02) { break } }
}
if (Test-AsagaoV02) { Write-Output $url } else { throw 'El servidor de Asagao v02 no responde en 8129' }
