# Publicação do SETE

Estado local. Nenhum endereço reservado. Nenhuma chave de produção deve ser colocada no Git ou neste documento.

## Opção gratuita com endereço curto

Hospedar a aplicação Next com servidor, por exemplo na Netlify, e usar Cloudflare Pages apenas para os atalhos de campanha. O domínio visível muda após o redirecionamento. Para manter o mesmo endereço, usar diretamente o subdomínio da hospedagem ou conectar um domínio próprio. A disponibilidade do nome depende da conta e do provedor.

- [Netlify com Next.js](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/) e [plano gratuito](https://www.netlify.com/blog/introducing-netlify-free-plan/). Conferir cotas no painel. Validar middleware Node, rotas privadas, autenticação e Pix simulado em uma prévia HTTPS antes de publicar.
- [Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/direct-upload/) e [regras de redirecionamento](https://developers.cloudflare.com/pages/configuration/redirects/). Não enviar a pasta do projeto, public ou .next. O arquivo apresentacao.mp4 tem mais de 25 MiB e o site completo depende de servidor.
- [Registro de domínio próprio](https://get.dev/). Verificar preço inicial e renovação.

## Sequência de publicação

1. Criar branch de teste no Neon. Aplicar os arquivos SQL revisados na ordem de scripts/demo.mjs, sem importar conteúdo ilustrativo para produção. Conferir compatibilidade dos papéis PostgreSQL e testar as políticas. A demo PGlite perde dados ao encerrar.
2. Configurar os segredos do servidor pelo painel da hospedagem. Conferir .env.example. Manter a conexão administrativa fora do runtime. Não enviar credenciais em mensagens. Deixar SITE_URL vazio na prévia para pedir não indexação. Proteger a prévia com controle de acesso. Não indexar não equivale a restringir acesso.
3. Validar a URL HTTPS gerada, os cookies seguros, o login, o bloqueio de acesso, a duração da visita e o webhook em ambiente de teste. Ativar limites de requisição para login, cadastro, captura e criação de Pix. Testar restauração de backup. Configurar alertas e remover e-mails, cookies e segredos dos logs.
4. Resolver as rotas de termos e privacidade, conferir direitos de uso, conteúdo, suporte e preços antes de aceitar pedidos. Confirmar que o gateway está configurado no ambiente certo. Cadastrar o webhook diretamente no endereço final do servidor. Nunca passar o webhook ou dados pessoais pelo atalho.
5. Depois de validar o destino, definir SITE_URL como a origem HTTPS pública e refazer o build. Rodar o gerador abaixo com a mesma origem. Enviar apenas .link-pages para o projeto Pages escolhido. Conferir os quatro atalhos antes de divulgar.

    node scripts/short-link.mjs

O gerador cria redirecionamentos 302 para a página inicial, /ver, /teste e /planos. Para mudar o destino, gerar novamente e substituir a publicação. O script não chama APIs externas nem realiza deploy.

## Validação local

    $env:SETE_DIST='.next-campanha'
    npm.cmd run lint && npm.cmd run build
    npm.cmd audit --omit=dev
    node tests/auth.mjs
    $env:DEMO_PORT='3076'
    node scripts/demo.mjs

Em outro terminal

    $env:TEST_URL='http://127.0.0.1:3076'
    node tests/security.mjs
    node tests/assets.mjs
    node tests/campaign.mjs
    node tests/game.mjs

Os testes locais usam gateway simulado. A CSP atual restringe objetos, base, formulários e enquadramento. Ainda não aplica nonces aos scripts. Auditar novamente após integrar hospedagem, mídia externa e pagamentos.
