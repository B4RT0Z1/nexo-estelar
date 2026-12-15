# Simula la API, el ingreso de una clave ficticia y dos ejecuciones completas sin red.
$ErrorActionPreference = 'Stop'
$roles = [Collections.Generic.List[object]]::new()
$items = [Collections.Generic.List[object]]::new()
$server = '1582491871660220428'
function Read-Host($Prompt,[switch]$AsSecureString) {
    if ($AsSecureString) { return [Security.SecureString]::new() }
    return 'CREAR'
}
function Invoke-RestMethod($Uri,$Method,$Body,$ContentType,$Headers,$MaximumRedirection,$TimeoutSec) {
    $base = "https://discord.com/api/v10/guilds/$server"
    if ($Method -eq 'Get') {
        if ($Uri -eq 'https://discord.com/api/v10/users/@me') { return @{bot=$true;id='1582492880847773818'} }
        if ($Uri -eq $base) { return @{id=$server;name='SWTOR: Nexo Estelar';roles=$roles.ToArray()} }
        if ($Uri -eq "$base/channels") { return ,$items.ToArray() }
    }
    if ($Method -ne 'Post' -or $Uri -notin @("$base/roles","$base/channels")) { throw 'Solicitud inesperada' }
    $data = [Text.Encoding]::UTF8.GetString($Body) | ConvertFrom-Json -AsHashtable
    $data.id = [string]($items.Count + $roles.Count + 10)
    if ($Uri -eq "$base/roles") {
        if ($data.permissions -ne '0') { throw 'Permiso inesperado' }
        $roles.Add($data)
    } else {
        $items.Add($data)
    }
    return $data
}
foreach ($run in 1,2) {
    $result = & (Join-Path $PSScriptRoot 'Configurar.ps1') -Aplicar
    if ($result -ne 'NEXO_OK' -or $items.Count -ne 18 -or $roles.Count -ne 8) { throw 'Estructura incompleta o duplicada' }
}
Write-Host 'Simulación correcta sin duplicados.'
