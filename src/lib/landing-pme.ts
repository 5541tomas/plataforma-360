// Lead magnet para donos de PME e diretores comerciais: «Os 7 Erros das Vendas Imprevisíveis» (equipas.thomasfaria.pt)
import type { Landing } from "./landing";
import type { Offer } from "./magnets";
import type { SeqT } from "./automation-templates";

const STORAGE = "https://mkkjfqfgjjkdzqtxcska.supabase.co/storage/v1/object/public/p360-public/8659fe4d-1c82-46a1-a422-2effb8039466";

export const TEAM_SIZES = ["Só eu vendo", "1 a 3 comerciais", "4 a 10 comerciais", "11 a 25 comerciais", "Mais de 25 comerciais"];

export const GUIDE_PME: Landing = {
  theme: "noir", brand: "THOMAS FARIA", edition: "GUIA GRATUITO · EXCERTO DE «COMANDO COMERCIAL»",
  hero: {
    badge: "GUIA GRÁTIS", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS",
    lines: ["VENDAS", "PREVISÍVEIS,"], accent: "sem depender de ti.", photo: "/brand/thomas-hero.jpg",
    lead: "Os 7 erros que deixam as vendas da tua empresa entre meses bons e meses maus, e o **passo a passo para os corrigir com a tua equipa.** 15 minutos de leitura, uma semana de ação.",
    bullets: ["Deixar de ser tu a fechar os negócios importantes", "Saber quanto vais faturar nos próximos 60 dias", "Proteger a margem com regras de comissões e descontos"],
    cta: "QUERO O GUIA GRÁTIS", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos.",
  },
  ab: { on: true, lines: ["PARA DE", "VENDER"], accent: "pela equipa.", lead: "Vendas imprevisíveis não são azar. **São falta de sistema.** Os 7 erros que mantêm PME com boas equipas presas entre meses bons e meses maus, e como os corrigir." },
  ticker: ["SEM MESES MAUS SEM EXPLICAÇÃO", "SEM DEPENDER DO DONO", "SEM PREVISÕES COM PALPITES", "SEM DESCONTOS SEM REGRAS", "SEM LEADS PERDIDAS", "SEM DEPENDER DA SORTE"],
  honest: {
    eyebrow: "VAMOS SER HONESTOS",
    pairs: [["A tua equipa não é o problema.", "O *sistema* é."], ["As leads não são más.", "Ninguém lhes *liga a tempo.*"], ["O mês não correu mal por azar.", "Ninguém viu os *números* a tempo."]],
    after: "Donos competentes, equipas esforçadas e nenhum sistema a ligar as duas coisas. É o padrão que vejo, semana após semana, em empresas muito diferentes.",
  },
  list: {
    title: "OS 7 ERROS", accent: "das vendas imprevisíveis.", intro: "Nenhum deles é falta de esforço. É falta de sistema. Quantos acontecem na tua empresa?",
    items: [
      { t: "Fechar tu os negócios importantes.", d: "A equipa aprendeu que, no fim, quem fecha e quem dá o desconto és tu. E a empresa só cresce até onde chegam as tuas horas." },
      { t: "Pedir mais leads sem fazer contas.", d: "Subir 5 pontos em cada etapa do funil pode valer 35% menos leads para o mesmo resultado. A engenharia inversa está no guia." },
      { t: "Ligar uma vez e desistir.", d: "Antes de mudares de agência: quanto tempo demorámos a responder, e quantas vezes tentámos? A cadência de 14 dias resolve." },
      { t: "Prever vendas com palpites.", d: "«Quanto vamos faturar nos próximos 60 dias?» A previsão ponderada responde com um número, não com esperança." },
      { t: "Pagar comissão sobre a faturação.", d: "Com comissão sobre a faturação, um desconto de 10% tira 10% ao comercial e 33% à empresa." },
      { t: "Dar desconto sem pedir nada.", d: "Numa empresa com 30% de margem, 10% de desconto obriga a vender mais 50% para ganhar o mesmo." },
      { t: "Olhar para os números no fim do mês.", d: "No dia 30 já não há nada a fazer. Três rituais de 30 minutos por semana mudam o jogo." },
    ],
  },
  deliverables: {
    eyebrow: "ZERO TEORIA", title: "15 minutos de leitura.", accent: "Uma semana de ação.",
    items: ["Autodiagnóstico de 10 perguntas: em que estágio está a tua empresa", "4 scripts prontos a usar pela tua equipa", "A matemática comercial: quantas leads precisas mesmo", "Um desafio de 7 dias para fazeres com o teu diretor comercial"],
    images: [{ src: `${STORAGE}/pme-autodiagnostico.jpg`, alt: "Página do autodiagnóstico" }, { src: `${STORAGE}/pme-matematica.jpg`, alt: "Página da matemática comercial" }, { src: `${STORAGE}/pme-cadencia.jpg`, alt: "Página da cadência de 14 dias" }],
  },
  about: {
    eyebrow: "Quem sou eu e como te posso ajudar?", first: "THOMAS", last: "Faria.", photo: `${STORAGE}/pme-thomas.jpg`,
    paragraphs: [
      "Comecei no fitness, como diretor de um clube e mais tarde com o meu próprio ginásio. Passei pela venda automóvel e **hoje acompanho donos de PME e equipas comerciais todas as semanas**.",
      "Analiso as leads de cada comercial, por origem e por resultado, e ajudo a transformar vendas imprevisíveis em **resultados mensais previsíveis**.",
    ],
    quote: ["“O que não se mede, não se gere.", "O que não se revê, esquece-se.”"],
  },
  final: { title: "E AGORA", a_title: "Continuar igual.", a_text: "Mais um trimestre de meses bons, meses maus e tu a fechar os negócios importantes.", b_title: "15 minutos de leitura e uma semana a corrigir o que está a travar as vendas.", cta: "QUERO O GUIA GRÁTIS" },
  areas: TEAM_SIZES,
  consent: "Aceito receber o guia e mensagens do Thomas por email e WhatsApp. Sem spam, e paro quando me pedires.",
  privacy: { updated: "4 de dezembro de 2026", controller: "Thomas Pinheiro, que trabalha sob a marca Thomas Faria | Estratégia & Crescimento", email: "geral@thomasfaria.pt" },
  form: { company: true, areaLabel: "A tua equipa comercial", areaPlaceholder: "Quantos comerciais têm?" },
  thanks: { quiz: false, meetTitle: "Conversa de diagnóstico comercial com o Thomas.", meetText: "Olhamos para o teu resultado no autodiagnóstico, para os teus números e para a forma como a equipa vende hoje. Sais com a engrenagem que mais está a travar as vendas e o primeiro passo para a pôr a rodar." },
  proofLabel: "empresas já pediram o guia",
  exec: {
    cover: `${STORAGE}/pme-capa.jpg`,
    stats: [["10", "perguntas de autodiagnóstico"], ["4", "scripts prontos a usar"], ["7", "ações para fazer hoje"]],
    stages: {
      eyebrow: "ANTES DE MAIS", title: "Em que estágio está", accent: "a tua empresa?",
      intro: "Quase todas as PME estão numa destas três colunas. O guia ajuda-te a passar para a da direita, **sem perder o que já funciona.**",
      cols: [
        { name: "Depende do dono", rows: [["Quem vende", "O dono, com ajuda"], ["Como se sabe o que vai entrar", "Não se sabe"], ["Se alguém sai", "A empresa para"], ["O maior risco", "O dono esgota-se"]] },
        { name: "Depende de pessoas", tag: "O mais comum", rows: [["Quem vende", "Dois ou três comerciais fortes"], ["Como se sabe o que vai entrar", "Pergunta-se aos comerciais"], ["Se alguém sai", "Perdem-se clientes e meses"], ["O maior risco", "A estrela manda na empresa"]] },
        { name: "Depende do sistema", rows: [["Quem vende", "Uma equipa com processo comum"], ["Como se sabe o que vai entrar", "Lê-se no pipeline"], ["Se alguém sai", "Substitui-se com perdas pequenas"], ["O maior risco", "A rotina vira burocracia"]] },
      ],
    },
    numbers: {
      eyebrow: "A MATEMÁTICA COMERCIAL", title: "Menos 187 leads.", accent: "O mesmo resultado.",
      before: ["533", "leads por mês hoje"], after: ["346", "com +5 pontos por etapa"], delta: "−35% de leads",
      rows: [["Lead → reunião", "25%", "30%"], ["Reunião → proposta", "50%", "55%"], ["Proposta → fecho", "30%", "35%"], ["Leads para 50.000 €/mês", "533", "346"]],
      text: "Exemplo com 50.000 € por mês e ticket de 2.500 €. **Melhorar a conversão é quase sempre mais barato do que comprar leads.** No guia tens a engenharia inversa para fazeres a conta com os teus números.",
    },
  },
};

export const GUIDE_PME_OFFER: Offer & { whatsapp: string; keyword: string; guide_url: string; whatsapp_body: string; auto_email: boolean; product: string } = {
  whatsapp: "351920801335", keyword: "GUIA", guide_url: `${STORAGE}/vendas-imprevisiveis.pdf`, auto_email: true, product: "Programa de 8 sessões",
  meeting_label: "MARCAR CONVERSA DE DIAGNÓSTICO",
  email_subject: "O teu guia: Os 7 Erros das Vendas Imprevisíveis",
  email_body: "Olá {{primeiro_nome}},\n\nAqui está o teu guia «Os 7 Erros das Vendas Imprevisíveis»:\n{{link_guia}}\n\nComeça pelo autodiagnóstico da página 3: são 10 perguntas e 3 minutos, e no fim sabes em que estágio está a tua empresa. Se tens diretor comercial, faz o autodiagnóstico com ele e comparem as respostas.\n\nSe quiseres ir mais rápido, marcamos uma conversa de diagnóstico comercial, sem custos:\n{{link_reuniao}}\n\nUm abraço,\n{{meu_nome}}",
  whatsapp_body: "Olá {{primeiro_nome}}! Aqui está o teu guia «Os 7 Erros das Vendas Imprevisíveis» 👇 {{link_guia}}\n\nComeça pelo autodiagnóstico da página 3 (3 minutos) e depois diz-me o teu total. Ajudo-te a ler o resultado 😉\n\n{{meu_nome}}",
};

/** WhatsApp para donos de PME: 5 mensagens em 13 dias, cada uma com algo para aplicar na própria semana */
export const PME_WHATSAPP: SeqT = {
  key: "pme-wa", name: "Vendas Imprevisíveis — WhatsApp", description: "Para donos de PME e diretores comerciais que pediram o guia: 5 mensagens em 13 dias que levam à conversa de diagnóstico comercial. Pára quando a pessoa responde.", stop_on_stage_change: true,
  steps: [
    { delay: 2, channel: "whatsapp", body: "{{primeiro_nome}}, uma ajuda para leres o autodiagnóstico do guia:\n\n• *0 a 3 «sim»:* depende do sistema. Tens máquina; o próximo salto está na margem e no ritmo.\n• *4 a 6:* depende de pessoas. Se um comercial forte sai, o ano estraga-se. É o perfil mais comum.\n• *7 a 10:* depende do dono. As vendas acontecem pelo teu esforço, e é aí que as primeiras mudanças dão resultado mais depressa.\n\nQuantos «sim» marcaste? Responde com o número e digo-te por onde começar." },
    { delay: 2, channel: "whatsapp", body: "Fiz as contas a um caso típico, {{primeiro_nome}}:\n\nObjetivo de 50.000 €/mês com ticket de 2.500 €. Com 25% de lead → reunião, 50% de reunião → proposta e 30% de fecho, precisas de *533 leads por mês*.\n\nSe cada etapa subir só 5 pontos, passas a precisar de *346*. Menos 187 leads para o mesmo resultado.\n\nMelhorar a conversão é quase sempre mais barato do que comprar leads. Já sabes qual é a tua taxa mais baixa?" },
    { delay: 2, channel: "whatsapp", body: "{{primeiro_nome}}, uma pergunta que muda reuniões comerciais:\n\n«Qual é o valor *ponderado* do pipeline a 60 dias, e quanto nos falta?»\n\nMultiplica o valor de cada oportunidade pela probabilidade da etapa e soma tudo. Um pipeline que «parece» valer 52.500 € costuma valer menos de metade.\n\nExperimenta fazer a pergunta à equipa na segunda-feira. Que número te deram?" },
    { delay: 3, channel: "whatsapp", body: "{{primeiro_nome}}, nestes dias viste o autodiagnóstico, a matemática comercial e a previsão ponderada. Falta a parte que um guia não faz: olhar para a tua empresa.\n\nProponho uma conversa de diagnóstico comercial, sem custos:\n• olhamos para o teu resultado no autodiagnóstico e para os teus números;\n• vemos como a equipa vende hoje;\n• sais com a engrenagem que mais está a travar as vendas e o primeiro passo para a pôr a rodar, quer trabalhes comigo quer não.\n\nEscolhe a hora aqui: {{link_reuniao}}" },
    { delay: 4, channel: "whatsapp", body: "Última mensagem sobre o guia, prometo 🙂\n\nSe só ficares com uma coisa, que seja esta: *marca uma reunião comercial de 30 minutos todas as segundas-feiras, com agenda fixa*: vitórias, números, previsão, foco e compromissos.\n\nO que se revê todas as semanas deixa de depender da sorte.\n\nSe um dia quiseres pôr isto a funcionar na tua empresa, responde «quero» e marcamos. Boa semana, {{primeiro_nome}}." },
    { delay: 2, channel: "task", body: "Última tentativa: ligar a {{nome}} ({{empresa}}) — recebeu o guia das vendas imprevisíveis e as 5 mensagens, ainda sem resposta nem reunião" },
  ],
};

/** Desafio de 7 dias por email (o do guia, página 11), com o convite no fim */
export const PME_CHALLENGE: SeqT = {
  key: "pme-desafio", name: "Desafio 7 dias PME — email", description: "Para quem pediu o guia das vendas imprevisíveis: uma ação por dia durante 7 dias úteis, de preferência com o diretor comercial, e o convite para a conversa de diagnóstico no fim.", stop_on_stage_change: true,
  steps: [
    { delay: 1, channel: "email", subject: "Dia 1 de 7: o autodiagnóstico a dois", body: "Olá {{primeiro_nome}},\n\nBem-vindo ao desafio de 7 dias. Ler não muda a tua empresa; aplicar muda. Uma ação por dia, de preferência com o teu diretor comercial ou com a equipa.\n\nAção de hoje: façam o autodiagnóstico da página 3, cada um sozinho, e comparem as respostas. As perguntas em que discordam são as conversas mais úteis da semana.\n\nO guia está aqui: {{link_guia}}\n\nResponde a este email com o teu total, leio todas as respostas.\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 2 de 7: onde está a fuga", body: "{{primeiro_nome}},\n\nAção de hoje: calcula as tuas três taxas de conversão com os números dos últimos três meses.\n\n1. Lead → reunião\n2. Reunião → proposta\n3. Proposta → fecho\n\nA mais baixa é onde está a fuga. E melhorar a conversão é quase sempre mais barato do que comprar mais leads.\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 3 de 7: quanto tempo demoram a responder?", body: "{{primeiro_nome}},\n\nO marketing diz que mandou cem leads; os comerciais dizem que noventa não prestavam. Antes de mudares de agência, pergunta: quanto tempo demorámos a responder, e quantas vezes tentámos?\n\nAção de hoje: começa a medir o tempo entre a entrada de cada lead e o primeiro contacto, por comercial. Os números vão surpreender-te.\n\nE guarda este script para quem não atende:\n«Olá [nome], tentei falar consigo algumas vezes sobre [tema]. Não quero insistir. Posso fechar a sua ficha, ou ainda faz sentido falarmos? Basta responder com um 1 (falamos) ou um 2 (fecho).»\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 4 de 7: o pipeline deixa de mentir", body: "{{primeiro_nome}},\n\nAção de hoje: limpa o pipeline e faz a primeira previsão ponderada a 60 dias.\n\nTrês regras para o CRM deixar de mentir:\n1. Cada oportunidade tem valor, etapa e próximo passo com data.\n2. Motivo de perda obrigatório, de uma lista curta.\n3. Oportunidades paradas há mais do dobro do ciclo médio avançam com um passo concreto ou fecham como perdidas.\n\nDepois multiplica o valor de cada uma pela probabilidade da etapa e soma. Esse é o número real.\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 5 de 7: comissões que protegem a margem", body: "{{primeiro_nome}},\n\nOs comerciais não fazem o que lhes dizes: fazem o que lhes pagas.\n\nAção de hoje: escreve o teu plano de comissões numa página e simula-o sobre a margem. Se não cabe numa página, ou se nenhum comercial o consegue calcular sozinho, é complexo demais.\n\nOs cinco princípios de um bom plano: simples, sobre a margem recebida, sem tetos, próximo do resultado, escrito e estável.\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 6 de 7: desconto com regras", body: "{{primeiro_nome}},\n\nUm desconto de 10% numa empresa com 30% de margem obriga a vender mais 50% para ganhar o mesmo.\n\nAção de hoje: define a margem mínima por linha de produto e os escalões de desconto (até X% o comercial, até Y% o diretor, acima disso o dono). E a regra de ouro: nunca dar sem receber.\n\n«Consigo chegar a esse valor se o pagamento for feito na adjudicação. Fechamos assim?»\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Dia 7 de 7: a reunião de segunda-feira", body: "{{primeiro_nome}},\n\nÚltima ação: faz a primeira reunião comercial de 30 minutos, com agenda fixa: vitórias, números, previsão a 60 dias, foco da semana e compromissos.\n\nMarca-a já para todas as segundas-feiras. O que se revê todas as semanas deixa de depender da sorte.\n\nAmanhã envio-te uma última coisa.\n\n{{meu_nome}}" },
    { delay: 1, channel: "email", subject: "Fizeste os 7 dias. E agora?", body: "{{primeiro_nome}},\n\nSe fizeste as 7 ações, já tens mais sistema do que a maioria das PME que conheço.\n\nUm guia dá-te ideias; uma conversa dá-te um plano. Proponho-te uma conversa de diagnóstico comercial, sem custos: olhamos para o teu resultado no autodiagnóstico, para os teus números e para a forma como a equipa vende hoje. Sais com a engrenagem que mais está a travar as vendas e o primeiro passo para a pôr a rodar.\n\nEscolhe a hora aqui: {{link_reuniao}}\n\nUm abraço,\n{{meu_nome}}" },
  ],
};
