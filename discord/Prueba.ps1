# Simulación sin acceso a red ni a credenciales. Se comprueba también una segunda ejecución.
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'Configurar.ps1')
$Aplicar=$true
$guild=@{roles=@()}
$list=[Collections.Generic.List[object]]::new()
function Invoke-NexoDiscord([string]$Ruta, $Datos) {
    if ($Ruta -notin @('/channels','/roles') -or !$Datos.name) { throw 'Solicitud inesperada' }
    $Datos.id=[string]($list.Count + 10)
    if ($Ruta -eq '/roles') {
        if ($Datos.permissions -ne '0') { throw 'Permiso inesperado' }
        $guild.roles += $Datos
    }
    $list.Add($Datos)
    return $Datos
}
New-NexoLayout
$existing = @($list | Where-Object { $_.Contains('type') })
if ($existing.Count -ne 18 -or $guild.roles.Count -ne 8) { throw 'Estructura incompleta' }
if (@($existing | Where-Object { $_.permission_overwrites -and $_.permission_overwrites[0].deny -eq '377957124096' -and $_.type -eq 0 } -ErrorAction SilentlyContinue).Count -ne 3) { throw 'Revisar permisos' }
New-NexoLayout
if ($list.Count -ne 26) { throw 'Duplicados' }
Write-Host 'Simulación correcta sin duplicados.'
