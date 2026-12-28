$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'pruebas\karakasa-asagao-v01'
$url = 'http://127.0.0.1:8134/index.html'
function Test-Karakasa {
 try { return (Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:8134/js/karakasa.js' -TimeoutSec 2).StatusCode -eq 200 } catch { return $false }
}
if (-not (Test-Karakasa)) {
 $null = Start-Process -FilePath (Get-Command python.exe).Source -ArgumentList '-m http.server 8134 --bind 127.0.0.1' -WorkingDirectory $base -WindowStyle Hidden -PassThru
 for ($i=0; $i -lt 10; $i++) { Start-Sleep -Milliseconds 400; if (Test-Karakasa) { break } }
}
if (Test-Karakasa) { Write-Output $url } else { throw 'El servidor de Karakasa no responde en 8134' }
