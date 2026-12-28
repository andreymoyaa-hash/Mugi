$ErrorActionPreference = 'Stop'
$base = Join-Path $PSScriptRoot 'pruebas\mugi-sumi-caminata-v05'
$url = 'http://127.0.0.1:8127/paso10.html'
function Test-MugiDemo {
 try { return (Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2).Content.Contains('Mugi-paso10.png') } catch { return $false }
}
if (-not (Test-MugiDemo)) {
 $proc = Start-Process -FilePath (Get-Command python.exe).Source -ArgumentList '-m http.server 8127 --bind 127.0.0.1' -WorkingDirectory $base -WindowStyle Hidden -PassThru
 for ($i=0; $i -lt 8; $i++) { Start-Sleep -Milliseconds 400; if(Test-MugiDemo){break} }
}
if(Test-MugiDemo){ Write-Output $url }else{throw 'El servidor no responde en 8127'}
