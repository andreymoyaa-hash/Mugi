param([switch]$Limpiar)
$ErrorActionPreference='Stop'
# Solo caches recreables de Andy y archivos temporales con mas de 14 dias.
# Sin borrado recursivo de directorios, sin seguir enlaces y sin tocar proyectos.
$perfilLimpieza='C:\Users\andym'
$localLimpieza=Join-Path $perfilLimpieza 'AppData\Local'
$raicesLimpieza=@(
    @{Ruta=(Join-Path $localLimpieza 'npm-cache');Antiguedad=$false},
    @{Ruta=(Join-Path $localLimpieza 'uv\cache');Antiguedad=$false},
    @{Ruta=(Join-Path $localLimpieza 'Temp');Antiguedad=$true}
)
$libreAntesLimpieza=(Get-PSDrive C).Free
$bytesLimpieza=0L; $cantidadLimpieza=0; $omitidosLimpieza=0
$corteLimpieza=(Get-Date).AddDays(-14)
foreach($entradaLimpieza in $raicesLimpieza){
    if(-not(Test-Path -LiteralPath $entradaLimpieza.Ruta)){continue}
    $baseLimpieza=(Get-Item -LiteralPath $entradaLimpieza.Ruta -Force).FullName
    if($baseLimpieza -ne $entradaLimpieza.Ruta){throw 'La ruta no coincide con el destino permitido.'}
    if((Get-Item -LiteralPath $baseLimpieza -Force).Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'No se limpiaran enlaces.'}
    $candidatosLimpieza=Get-ChildItem -LiteralPath $baseLimpieza -File -Recurse -Force -ErrorAction SilentlyContinue
    foreach($archivoLimpieza in $candidatosLimpieza){
        if($entradaLimpieza.Antiguedad -and $archivoLimpieza.LastWriteTime -ge $corteLimpieza){continue}
        $rutaArchivoLimpieza=[IO.Path]::GetFullPath($archivoLimpieza.FullName)
        if(-not $rutaArchivoLimpieza.StartsWith($baseLimpieza+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Archivo fuera del destino permitido.'}
        $cursorLimpieza=$archivoLimpieza; $enlaceLimpieza=$false
        while($cursorLimpieza -and $cursorLimpieza.FullName -ne $baseLimpieza){
            if($cursorLimpieza.Attributes -band [IO.FileAttributes]::ReparsePoint){$enlaceLimpieza=$true;break}
            if($cursorLimpieza -is [IO.FileInfo]){$cursorLimpieza=$cursorLimpieza.Directory}else{$cursorLimpieza=$cursorLimpieza.Parent}
        }
        if($enlaceLimpieza){$omitidosLimpieza++;continue}
        if($Limpiar){
            try{Remove-Item -LiteralPath $rutaArchivoLimpieza -Force -ErrorAction Stop}
            catch{$omitidosLimpieza++;continue}
        }
        $bytesLimpieza+=$archivoLimpieza.Length; $cantidadLimpieza++
    }
}
$modoLimpieza=if($Limpiar){'Limpieza realizada'}else{'Vista previa: no se borro nada'}
[pscustomobject]@{Modo=$modoLimpieza;Archivos=$cantidadLimpieza;GBArchivos=[math]::Round($bytesLimpieza/1GB,2);Omitidos=$omitidosLimpieza;LibreCAntesGB=[math]::Round($libreAntesLimpieza/1GB,2);LibreCAhoraGB=[math]::Round((Get-PSDrive C).Free/1GB,2)}|Format-List
