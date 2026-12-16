param([string]$Leader,[switch]$Apply)
$ErrorActionPreference='Stop'
$cli='O:/DEV/OpenBot/resources/cli/openbot-cli.mjs'
$jobs=[ordered]@{
'muse-ember-1.1-free'='Motion|Proponha timing de entrada da galeria de seis capas com reduced motion.'
'deepseek-v4.1-flash-free'='Interacao|Revise como sincronizar capa e legenda ao alternar teclado e swipe.'
'mimo-v2.6-flash-free'='Mobile|Defina testes em 360px para gesto horizontal com rolagem vertical livre.'
'flint-v1.1-free'='Conversao|Escreva dois CTAs para testar a introducao por 24h sem prometer acesso total.'
'hy4-flash-free'='Contraste|Proponha estados de foco e selecao distinguiveis sem cor no fundo preto.'
'iceman-free'='Performance|Defina orcamento de texturas para seis capas WebGL em celular.'
'nemotron-3.5-lightning-free'='Video|Proponha teste da abertura NO SIGNAL apenas na primeira entrada.'
'nemotron-3.5-super-vl-free'='Direcao visual|Proponha hierarquia para capa ativa, miniaturas e sinopse no celular.'
'subq-savant-1.4-free'='Acessibilidade|Revise teclado e anuncios por leitor de tela em carrossel com canvas.'
'tidepool-alpha-free'='Roteiro|Proponha transicao entre video, previa e teste de 24h em tres frases.'
}
$jobs['big-pickle']='Galeria|Proponha teste de consistencia entre capa e legenda apos seis cliques rapidos.'
$available=@('opencode/big-pickle','opencode/mimo-v2.6-flash-free','opencode/nemotron-3.5-lightning-free','opencode/deepseek-v4.1-flash-free')
if($Apply){
 if(!$Leader){throw 'Informe o agente com Scripts locais.'}
 $agents=node $cli list
 if($LASTEXITCODE -ne 0){throw 'OpenBot sem agente acessivel.'}
}
foreach($key in $jobs.Keys){
 if($available -notcontains "opencode/$key"){continue}
 $role,$task=$jobs[$key].Split('|')
 $name="SETE $role"
 if(!$Apply){Write-Output "$name - $key";continue}
 if($agents -match [regex]::Escape($name)){continue}
 $brief="Frontend SETE. Preto, verde e vermelho neon. Preserve hero e mascara. Apenas texto, sem ferramentas, arquivos ou comandos. Maximo 60 palavras. $task"
 node $cli agent create $Leader $name --description "Frontend SETE - $role" --task $brief --provider opencode --model "opencode/$key" --id "sete-team-$key"
 if($LASTEXITCODE -ne 0){throw "Falha em $name. Confira o modelo no OpenBot."}
 Start-Sleep -Seconds 3
}

