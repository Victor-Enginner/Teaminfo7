# Revisões independentes. Envie apenas informações públicas e sem credenciais.
$ErrorActionPreference = "Stop"
$tasks = @(
  @{role="Motion";model="opencode/deepseek-v4.1-flash-free";prompt="Proponha coreografia precisa de transição da VSL para o catálogo Warp Carousel WebGL com seis capas, parâmetros e movimento reduzido."},
  @{role="QA mobile";model="opencode/mimo-v2.6-flash-free";prompt="Projete 4 testes Playwright específicos para carrossel WebGL com seis temas, setas, swipe, fallback, CTA livre e sem bloquear scroll da página em 360px."}
)
$brief = "SETE. Visita gratuita de 24h com painel, capas e introdução. Passe pago de 24h por R$ 19,90 com aulas publicadas, materiais e ferramentas. Login antes da ativação ou Pix."
$cli = (Get-Command opencode.cmd).Source
$jobs = foreach ($task in $tasks) {
  if ($task.model -notmatch '^opencode/[a-z0-9.-]+-free$') {throw "Modelo bloqueado"}
  Start-Job -Name $task.role -ArgumentList $cli,$task.model,($brief+" "+$task.prompt) -ScriptBlock {
    param($cli,$model,$message)
    $dir = New-Item -ItemType Directory -Path (Join-Path $env:TEMP ("sete-op-"+[guid]::NewGuid()))
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    Set-Location $dir.FullName
    $env:OPENCODE_CONFIG_CONTENT='{"permission":{"*":"deny"},"share":"disabled"}'
    & $cli run -m $model "Responda em português, máximo 80 palavras. Sem ferramentas ou arquivos. $message" 2>&1
    if ($LASTEXITCODE) {throw "Falha no modelo $model"}
  }
}
try {
  $null = Wait-Job -Job $jobs -Timeout 100
  foreach ($job in $jobs) {
    Write-Output $job.Name
    if ($job.State -ne "Completed") {Write-Warning "Sem resposta válida. Nenhuma troca automática de modelo."}
    Receive-Job -Job $job -ErrorAction Continue
  }
} finally {
  Stop-Job -Job $jobs
  Remove-Job -Job $jobs
}


