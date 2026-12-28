$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'pruebas\asagao-jugable-v03'
$url = 'http://127.0.0.1:8130/index.html'
function Test-AsagaoV03 {
 try { return (Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8130/js/actores.js' -TimeoutSec 2).StatusCode -eq 200 } catch { return $false }
}
if (-not (Test-AsagaoV03)) {
 $null = Start-Process -FilePath (Get-Command python.exe).Source -ArgumentList '-m http.server 8130 --bind 127.0.0.1' -WorkingDirectory $base -WindowStyle Hidden -PassThru
 for ($i=0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 400; if (Test-AsagaoV03) { break } }
}
if (Test-AsagaoV03) { Write-Output $url } else { throw 'El servidor de Asagao v03 no responde en 8130' }
