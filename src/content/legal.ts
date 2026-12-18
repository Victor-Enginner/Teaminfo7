// Textos legais e de ajuda pública. Mantidos aqui (src/content) para edição
// sem tocar nos componentes de página.

type Section = { heading: string; paragraphs?: string[]; items?: string[] };
export type LegalPage = {
  title: string;
  description: string;
  updated: string;
  lead: string;
  sections: Section[];
};

export const legalPages = {
  termos: {
    title: "Termos de uso",
    description:
      "Condições para criar a conta e usar a plataforma SETE, seus planos, pagamentos e conteúdo.",
    updated: "17 de dezembro de 2026",
    lead: "Ao criar uma conta ou usar a plataforma SETE, você aceita as condições abaixo. Leia com atenção antes de contratar qualquer plano.",
    sections: [
      {
        heading: "1. Objeto",
        paragraphs: [
          "O SETE é uma plataforma educacional online com videoaulas, materiais de estudo, ferramentas e uma área de comunidade. O conteúdo tem fins estritamente educacionais.",
          "As técnicas apresentadas, inclusive as de segurança da informação, devem ser usadas apenas em sistemas próprios ou em sistemas para os quais você tenha autorização por escrito. O uso para atividades ilegais é proibido e é responsabilidade exclusiva do usuário.",
        ],
      },
      {
        heading: "2. Conta e cadastro",
        items: [
          "Para usar a plataforma você precisa de uma conta com e-mail válido e senha de uso pessoal.",
          "Você é responsável por manter a senha em sigilo e por toda atividade feita na sua conta.",
          "A confirmação do e-mail é obrigatória para ativar o passe gratuito e contratar planos.",
          "É permitida uma conta por pessoa. Contas com dados falsos, duplicadas ou usadas para burlar limites podem ser suspensas.",
          "Se você for menor de idade, use a plataforma com a autorização e o acompanhamento de um responsável.",
        ],
      },
      {
        heading: "3. Planos, testes e pagamento",
        items: [
          "Os planos pagos são vendidos por período determinado, com pagamento único via Pix processado pela AbacatePay. Não há renovação automática nem cobrança recorrente.",
          "O acesso pago é liberado após a confirmação do pagamento e vale pelo período contratado. Para continuar depois do fim do período, é preciso escolher novo período.",
          "O teste gratuito dá acesso limitado por 24 horas e pode ser usado uma vez por conta.",
          "Os preços e períodos disponíveis estão sempre visíveis na página de planos. Podemos alterar preços para novas compras, sem afetar períodos já pagos.",
        ],
      },
      {
        heading: "4. Uso permitido e condutas proibidas",
        paragraphs: [
          "Você recebe uma licença pessoal, limitada, intransferível e não exclusiva para assistir às aulas e usar os materiais para estudo próprio.",
        ],
        items: [
          "Proibido revender, redistribuir, publicar, gravar ou compartilhar o conteúdo, no todo ou em parte, sem autorização escrita.",
          "Proibido usar a plataforma para atacar, invadir, danificar ou acessar sistemas de terceiros sem autorização.",
          "Proibido tentar burlar controles de acesso, testes de verificação, limites de uso ou áreas restritas.",
          "Proibido usar os canais da comunidade para spam, golpes, assédio ou divulgação de conteúdo ilegal.",
        ],
      },
      {
        heading: "5. Cancelamento e reembolso",
        paragraphs: [
          "Em compras feitas pela internet, você pode desistir da compra em até 7 dias corridos a contar do pagamento, conforme o artigo 49 do Código de Defesa do Consumidor.",
          "Pedidos de cancelamento, reembolso ou qualquer problema com a compra devem ser enviados pelo canal de Suporte da plataforma, que responde em horário comercial. Reembolsos de outros casos serão analisados individualmente.",
        ],
      },
      {
        heading: "6. Suspensão e encerramento",
        paragraphs: [
          "Podemos suspender ou encerrar uma conta, sem devolução, em caso de violação destes termos, fraude no pagamento, compartilhamento de acesso ou uso que prejudique a plataforma ou outros usuários. Você também pode pedir o encerramento da sua conta quando quiser.",
        ],
      },
      {
        heading: "7. Conteúdo e propriedade intelectual",
        paragraphs: [
          "A marca SETE, o layout, os vídeos, os textos, os materiais e as ferramentas são de propriedade do SETE ou de seus licenciantes e são protegidos pela legislação aplicável. Nada nestes termos transfere a você qualquer direito sobre esse conteúdo.",
        ],
      },
      {
        heading: "8. Limitação de responsabilidade",
        paragraphs: [
          "O conteúdo é educacional. Os resultados dependem da sua dedicação e da aplicação do que foi estudado; não garantimos aprovação em provas, contratação, renda ou qualquer resultado específico.",
          "Podemos corrigir falhas, mudar funcionalidades e suspender a plataforma temporariamente para manutenção. Não somos responsáveis por falhas de conexão, de dispositivos ou de serviços de terceiros fora do nosso controle.",
        ],
      },
      {
        heading: "9. Alterações destes termos",
        paragraphs: [
          "Podemos atualizar estes termos. A data no topo mostra a última revisão. Mudanças relevantes serão comunicadas na plataforma. Se você continuar usando o SETE depois da mudança, aceita a versão atualizada.",
        ],
      },
      {
        heading: "10. Legislação e foro",
        paragraphs: [
          "Estes termos seguem as leis brasileiras, em especial o Código de Defesa do Consumidor, o Marco Civil da Internet e a Lei Geral de Proteção de Dados (LGPD). Fica eleito o foro do domicílio do consumidor para resolver disputas.",
        ],
      },
    ],
  },
  privacidade: {
    title: "Política de privacidade",
    description:
      "Como o SETE coleta, usa, guarda e protege seus dados pessoais, conforme a Lei Geral de Proteção de Dados (LGPD).",
    updated: "17 de dezembro de 2026",
    lead: "Esta política explica quais dados o SETE coleta, para que servem, com quem são compartilhados e como você pode exercer seus direitos previstos na LGPD (Lei 13.709/2018).",
    sections: [
      {
        heading: "1. Dados que coletamos",
        items: [
          "Cadastro: e-mail, senha (guardada apenas como hash com sal, nunca em texto puro), nome e dados do perfil como nível e papel na plataforma.",
          "Verificação de e-mail: tokens de confirmação, com validade curta e armazenados em hash.",
          "Sessão: cookie de sessão e identificador em hash, com validade de 7 dias.",
          "Atividade: progresso nas aulas, testes gratuitos ativados, acessos e pedidos de suporte.",
          "Pagamentos: histórico de pedidos, produto escolhido, valor, status e identificadores da cobrança Pix gerados pela AbacatePay. Não recebemos nem guardamos dados bancários.",
          "Segurança: endereço IP e contadores de tentativas, usados para limitar requisições e bloquear abuso; definição do código de verificação visual e registro de auditoria de ações administrativas.",
          "Lista de avisos: e-mail informado no formulário de captura, quando você marca o consentimento para receber contato sobre as aulas.",
        ],
      },
      {
        heading: "2. Cookies e armazenamento no navegador",
        paragraphs: [
          "Usamos apenas o necessário para o site funcionar. O cookie de sessão mantém você conectado e é protegido contra leitura por scripts (httpOnly). O tema escolhido (verde ou vermelho) e avisos já vistos ficam guardados no próprio navegador (localStorage e sessionStorage).",
          "Não usamos ferramentas de anúncios nem rastreadores de terceiros para criar perfis de comportamento.",
        ],
      },
      {
        heading: "3. Para que usamos os dados",
        items: [
          "Criar e proteger sua conta e confirmar seu e-mail.",
          "Liberar e controlar seu acesso aos planos e ao teste gratuito.",
          "Processar o pagamento via Pix e emitir o comprovante de acesso.",
          "Prevenir fraude, abuso e ataques (limite de tentativas, verificação visual e quando ativado o Cloudflare Turnstile).",
          "Enviar e-mails necessários ao serviço, como confirmação de cadastro.",
          "Prestar suporte e responder solicitações.",
          "Cumprir obrigações legais e regulatórias.",
        ],
      },
      {
        heading: "4. Base legal",
        paragraphs: [
          "Tratamos os dados para executar o contrato de uso da plataforma (art. 7º, V da LGPD), para cumprir obrigações legais (art. 7º, II), para atender interesses legítimos de segurança e prevenção a fraude (art. 7º, IX) e, no caso da lista de avisos, com o seu consentimento (art. 7º, I), que pode ser revogado quando quiser.",
        ],
      },
      {
        heading: "5. Compartilhamento com terceiros",
        paragraphs: [
          "Não vendemos seus dados. Compartilhamos apenas o necessário com prestadores que ajudam a operar a plataforma:",
        ],
        items: [
          "Neon: hospedagem do banco de dados PostgreSQL.",
          "Netlify: hospedagem e execução do site.",
          "AbacatePay: geração e confirmação de cobranças Pix.",
          "Resend: envio dos e-mails de confirmação.",
          "Cloudflare Turnstile: verificação anti-bot, quando ativada.",
          "Telegram e WhatsApp: apenas se você decidir entrar nos grupos da comunidade, pelos links exibidos na área de membros.",
        ],
      },
      {
        heading: "6. Segurança e retenção",
        paragraphs: [
          "Aplicamos medidas técnicas como conexões criptografadas (HTTPS), hash de senhas e tokens, controle de acesso por linha no banco (RLS) e limites de requisições. Nenhum sistema é totalmente imune a falhas; se houver incidente relevante, avisaremos os titulares afetados e a ANPD, conforme a legislação.",
          "Guardamos os dados da conta enquanto ela existir. Sessões duram 7 dias; tokens de confirmação, 30 minutos; contadores de tentativas ficam por janelas curtas; registros de pedidos podem ser mantidos por prazo fiscal e legal.",
        ],
      },
      {
        heading: "7. Seus direitos (LGPD)",
        paragraphs: [
          "Você pode pedir a confirmação da existência de tratamento, o acesso aos seus dados, a correção de dados incompletos ou desatualizados, a anonimização, o bloqueio ou a eliminação de dados desnecessários, a portabilidade, a informação sobre compartilhamentos e a revogação do consentimento. Para exercer esses direitos, envie sua solicitação pelo canal de Suporte da plataforma.",
          "Você também pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD).",
        ],
      },
      {
        heading: "8. Menores de idade",
        paragraphs: [
          "A plataforma não é direcionada a crianças. Adolescentes menores de 18 anos devem usar o SETE com a ciência e o acompanhamento de um responsável legal.",
        ],
      },
      {
        heading: "9. Alterações desta política",
        paragraphs: [
          "Podemos atualizar esta política. A data no topo mostra a última revisão. Mudanças relevantes serão comunicadas na plataforma.",
        ],
      },
    ],
  },
} satisfies Record<string, LegalPage>;
