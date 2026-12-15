param(
  [Parameter(Mandatory=$true)][string]$Current,
  [Parameter(Mandatory=$true)][string]$Destination,
  [Parameter(Mandatory=$true)][string]$SpanishModel,
  [Parameter(Mandatory=$true)][string]$PortugueseModel,
  [string]$Previous='-',
  [string]$Packs=(Join-Path $PSScriptRoot '..\packs'),
  [int]$Limit=0
)
$ErrorActionPreference='Stop'
if(Test-Path -LiteralPath $Destination){throw 'Usar una carpeta de salida nueva'}
New-Item -ItemType Directory -Path $Destination | Out-Null
foreach($language in 'es-419','pt-BR'){
  $dir=Join-Path $Destination $language
  $dict=Join-Path $Packs "$language.jsonl"
  $model=if($language -eq 'es-419'){$SpanishModel}else{$PortugueseModel}
  node (Join-Path $PSScriptRoot 'delta.cjs') $Current $Previous $dict $dir
  if($LASTEXITCODE -ne 0){throw 'No se pudo comparar la base'}
  python (Join-Path $PSScriptRoot 'draft.py') $language $model (Join-Path $dir 'revisar.jsonl') (Join-Path $dir 'borradores.jsonl') --limit $Limit
  if($LASTEXITCODE -ne 0){throw 'No se pudo traducir'}
}
