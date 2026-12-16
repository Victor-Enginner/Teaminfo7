param([ValidateSet('deepseek-v4.1-flash-free','mimo-v2.6-flash-free','nemotron-3.5-lightning-free','muse-ember-1.1-free')][string]$Modelo='deepseek-v4.1-flash-free')
$ErrorActionPreference='Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$alvo="opencode/$Modelo"
if((opencode.cmd models) -notcontains $alvo){throw "Modelo gratuito indisponível."}
$env:OPENCODE_CONFIG_CONTENT='{"share":"disabled","permission":{"external_directory":"ask","read":{"*":"allow","*.env*":"deny","**/.env*":"deny"},"bash":"ask","edit":"ask"}}'
opencode.cmd run --standalone -m $alvo 'Leia SETE-OPENCODE.md e AGENTS.md da pasta atual. Execute a fila de frontend desde a primeira etapa pendente. Registre progresso em SETE-STATUS.md. Sem deploy e sem outros modelos.'
if($LASTEXITCODE){throw "Execução interrompida. Confira a cota e as permissões."}
