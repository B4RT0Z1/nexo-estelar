param([switch]$Aplicar, [string]$ServerId = '1582491871660220428', [string]$ApplicationId = '1582492880847773818')
# El ID identifica al servidor público de la invitación, sin credenciales.
$roleNames = 'Español LATAM','Português BR','Imperio / Império','República','Líder de clan / guilda','Desarrollo / Dev','Traducción / Tradução','Pruebas / Testes'
$ErrorActionPreference = 'Stop'
$plan = [ordered]@{
    '01 · NEXO ESTELAR' = [ordered]@{
        'bienvenida-boas-vindas' = '¡Bienvenidos! Respeto, sin spam y con avisos de spoilers. Jugá en #busco-grupo o colaborá en #desarrollo-dev. · Boas-vindas! Respeito, sem spam e com avisos de spoilers. Encontre um grupo ou contribua com o projeto.'
        'anuncios-avisos' = 'Versiones y novedades · Versões e novidades. Beta privada 0.1.1 · 41 textos por idioma.'
        'aportes-apoio' = 'Aportes voluntarios · Doações opcionais. Nunca pedimos dinero por mensaje privado. Nunca cobramos por mensagem privada.'
    }
    '02 · CANTINA' = [ordered]@{
        'charla-es' = 'Presentate y contanos en qué servidor jugás.'
        'conversa-br' = 'Apresente-se e conte em qual servidor você joga.'
        'busco-grupo' = 'Servidor · facción / facção · actividad / atividade · horario y zona / horário e fuso'
        'clanes-guildas' = 'Un hilo por clan · Um tópico por guilda. Indicá servidor, facción, idioma y horarios.'
    }
    '03 · TALLER / OFICINA' = [ordered]@{
        'soporte-ajuda' = 'Versión, idioma y pasos · Versão, idioma e etapas. Ocultá tus datos personales. Oculte seus dados pessoais.'
        'traducciones-traducoes' = 'Revisión de español latino y portugués brasileño · Revisão de espanhol latino e português brasileiro'
        'desarrollo-dev' = 'Código, propuestas y pruebas · Código, sugestões e testes'
    }
    '04 · VOZ' = [ordered]@{
        'Cantina' = 0
        'Escuadrón · 1' = 4
        'Esquadrão · 2' = 4
        'Operaciones / Operações' = 16
    }
}
function Invoke-NexoDiscord([string]$Ruta, $Datos) {
    $options = @{
        Uri = $(if ($Ruta -eq '/users/@me') { 'https://discord.com/api/v10/users/@me' } else { "https://discord.com/api/v10/guilds/$serverId$Ruta" })
        Headers = $auth
        UserAgent = 'DiscordBot (https://github.com/B4RT0Z1/nexo-estelar, 0.1.1)'
        MaximumRedirection = 0
        TimeoutSec = 25
        Method = 'Get'
    }
    if ($Datos) {
        $options.Method = 'Post'
        $options.ContentType = 'application/json; charset=utf-8'
        $options.Body = [Text.Encoding]::UTF8.GetBytes(($Datos | ConvertTo-Json -Depth 6 -Compress))
    }
    for ($tryNumber=0; $tryNumber -lt 5; $tryNumber++) {
        try { return Invoke-RestMethod @options } catch {
            $code = [int]$_.Exception.Response.StatusCode
            if ($code -ne 429) {
                $apiCode = 0
                try { $apiCode = [int](($_.ErrorDetails.Message | ConvertFrom-Json).code) } catch {}
                $stage = switch ($Ruta) { '/users/@me' { 'identidad' } '/roles' { 'roles' } '/channels' { 'canales' } default { 'servidor' } }
                $problem = "Error HTTP $code en $($options.Method) $stage (Discord $apiCode)"
                if ($code -eq 403 -and $stage -ne 'identidad') {
                    Write-Information $problem -InformationAction Continue
                    Write-Host 'Verificá la autorización de la aplicación y los permisos de su rol en el servidor.'
                    if ((Read-Host 'Cuando termines escribí REINTENTAR, o Enter para salir') -ceq 'REINTENTAR') { continue }
                }
                throw $problem
            }
            $wait = 10
            try { $wait = [Math]::Max(1.0, [double](($_.ErrorDetails.Message | ConvertFrom-Json).retry_after)) } catch {}
            Start-Sleep -Seconds ([int][Math]::Ceiling($wait) + 1)
        }
    }
    throw 'Límite temporal de Discord. Intentá más tarde.'
}
function Add-NexoChannel($data) {
    $found = @($existing | Where-Object { $_.name -eq $data.name -and $_.type -eq $data.type -and $_.parent_id -eq $data.parent_id })
    if ($found.Count -gt 1) { throw "Hay duplicados de $($data.name). Revisá el servidor." }
    if ($found.Count -eq 1) {
        Write-Host "Se conserva $($data.name)"
        return $found[0].id
    }
    if (!$Aplicar) { Write-Host "  $($data.name)"; return $data.name }
    $item = Invoke-NexoDiscord '/channels' $data
    if (!$item.id) { throw 'Discord no confirmó la creación.' }
    Write-Host "Creado $($data.name)"
    return $item.id
}
function New-NexoLayout {
    foreach ($roleName in $roleNames) {
        if ($guild.roles.name -contains $roleName) { Write-Host "Se conserva $roleName"; continue }
        if (!$Aplicar) { Write-Host "  Rol · $roleName"; continue }
        $result = Invoke-NexoDiscord '/roles' @{name=$roleName; permissions='0'; mentionable=$false; hoist=$false}
        if (!$result.id) { throw 'Discord no confirmó la creación del rol.' }
        Write-Host "Creado $roleName"
    }
    foreach ($category in $plan.Keys) {
        $parent = Add-NexoChannel @{name=$category; type=4}
        foreach ($name in $plan[$category].Keys) {
            $info = $plan[$category][$name]
            $data = @{name=$name; parent_id=$parent; type=0}
            if ($info -is [int]) { $data.type=2; $data.user_limit=$info } else { $data.topic=$info }
            if ($category.StartsWith('01')) {
                # Enviar mensajes, crear hilos públicos y privados, escribir en hilos.
                $deny = (2048L -bor (1L -shl 35) -bor (1L -shl 36) -bor (1L -shl 38)).ToString()
                $data.permission_overwrites = @(@{id=$serverId; type=0; deny=$deny; allow='0'})
            }
            $null = Add-NexoChannel $data
        }
    }
}
$existing = @()
if (!$Aplicar) {
    Write-Host 'Vista previa local. No se conecta a Discord.'
    New-NexoLayout
    return
}
Write-Host "Destino: SWTOR: Nexo Estelar ($serverId)"
if ($serverId -notmatch '^[0-9]{17,20}$') { throw 'El ID debe ser numérico.' }
$key = Read-Host 'Token temporal del BOT de Discord (entrada oculta)' -AsSecureString
try {
    $auth = @{Authorization='Bot ' + ([Net.NetworkCredential]::new('', $key)).Password.Trim()}
    Write-Host 'Comprobando la identidad del bot...'
    $identity = Invoke-NexoDiscord '/users/@me'
    if (!$identity.bot -or $identity.id -ne $ApplicationId) { throw 'El bot no corresponde al Application ID indicado.' }
    Write-Host 'Comprobando el acceso del bot al servidor...'
    $guild = Invoke-NexoDiscord ''
    if ($guild.id -ne $serverId -or $guild.name -notin @('SWTOR: Nexo Estelar','Nexo Estelar')) { throw 'Servidor inesperado. Verificá el ID y el nombre.' }
    Write-Host 'Consultando los canales...'
    $existing = @(Invoke-NexoDiscord '/channels' | ForEach-Object { $_ })
    if ($existing.Count -eq 1 -and $existing[0] -is [array]) { $existing = $existing[0] }
    Write-Host "Destino confirmado por Discord: $($guild.name) ($serverId)"
    Write-Host 'Se crearán hasta 8 roles sin privilegios, 4 categorías, 10 canales de texto y 4 de voz. No se enviarán mensajes ni se editarán los canales existentes.'
    if ((Read-Host 'Escribí CREAR para continuar') -ceq 'CREAR') {
        New-NexoLayout
        $updated = Invoke-NexoDiscord ''
        $channels = Invoke-NexoDiscord '/channels'
        foreach ($role in $roleNames) {
            if ($updated.roles.name -notcontains $role) { throw "Revisá el rol $role" }
        }
        foreach ($category in $plan.Keys) {
            $parent = @($channels | Where-Object { $_.name -eq $category -and $_.type -eq 4 })
            if ($parent.Count -ne 1) { throw "Revisá la categoría $category" }
            foreach ($name in $plan[$category].Keys) {
                $found = @($channels | Where-Object { $_.parent_id -eq $parent[0].id -and $_.name -eq $name })
                if ($found.Count -ne 1) { throw "Revisá el canal $name" }
                if ($category.StartsWith('01')) {
                    $lock = @($found[0].permission_overwrites | Where-Object { $_.id -eq $ServerId -and ([long]$_.deny -band 377957124096L) -eq 377957124096L })
                    if (!$lock.Count) { throw "Revisá la lectura de $name para @everyone" }
                }
            }
        }
        Write-Output 'NEXO_OK'
        Write-Host 'Listo. Revisá los canales y retirá el bot temporal del servidor.'
    }
} finally {
    $auth = $null
    $key.Dispose()
}
