$ErrorActionPreference='Stop'
$dest=Join-Path $PSScriptRoot '..\camera'
$zip=Join-Path ([IO.Path]::GetTempPath()) ('orbita-'+[guid]::NewGuid().ToString()+'.zip')
Invoke-WebRequest -Uri 'https://github.com/AutoHotkey/AutoHotkey/releases/download/v2.0.34/AutoHotkey_2.0.34.zip' -OutFile $zip
if((Get-FileHash $zip).Hash -ne 'A7E5459AFF855ADB13A82243921C3D19AC773F2B531CE0BCB0EEACD82E20EE41'){throw 'No coincide el SHA-256 de AutoHotkey'}
Add-Type -AssemblyName System.IO.Compression.FileSystem
$a=[IO.Compression.ZipFile]::OpenRead($zip)
try {
  foreach($n in 'AutoHotkey64.exe','license.txt'){
    [IO.Compression.ZipFileExtensions]::ExtractToFile($a.GetEntry($n),(Join-Path $dest $n),$true)
  }
} finally { $a.Dispose() }
