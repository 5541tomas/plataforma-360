// As variantes da 1.ª ronda de testes (aprovadas pelo Thomas a 4/12/2026)
import type { Landing } from "./landing";
import type { Variant, Profile } from "./variants";

const STORAGE = "https://mkkjfqfgjjkdzqtxcska.supabase.co/storage/v1/object/public/p360-public/8659fe4d-1c82-46a1-a422-2effb8039466";

/* ---------------- Guia dos freelancers (7erros.thomasfaria.pt) ---------------- */
export const GUIDE_VARIANTS: Variant[] = [
  { key: "a", name: "A · Resultado", angle: "Clientes que pagam bem, todos os meses (atual)" },
  { key: "b", name: "B · Dor (design claro)", angle: "Para de trabalhar a mais",
    landing: { layout: "editorial", hero: { badge: "GUIA GRÁTIS", eyebrow: "PARA FREELANCERS · 13 PÁGINAS EM PDF", lines: ["PARA DE", "TRABALHAR"], accent: "a mais.", lead: "Talento não paga contas. **Método paga.** Os 7 erros que te mantêm entre meses cheios e meses vazios, e o passo a passo para os corrigir. Lê-se num café.", bullets: ["Criar oportunidades todos os dias", "Vender sem baixar o preço", "Gerir o dinheiro que entra"], cta: "QUERO O GUIA GRÁTIS", photo: "/brand/thomas-hero.jpg", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "c", name: "C · Dinheiro", angle: "O preço mínimo (guia + calculadora)",
    landing: { hero: { badge: "GUIA + CALCULADORA GRÁTIS", eyebrow: "PARA FREELANCERS · 13 PÁGINAS EM PDF", lines: ["COBRAS", "25 €/HORA?"], accent: "Devias cobrar 31.", lead: "A conta que quase nenhum freelancer faz: custos, impostos, férias e as horas que não faturas. O guia traz a **calculadora do teu preço mínimo** e os 7 erros que te fazem trabalhar a mais por menos.", bullets: ["Calcular o teu preço mínimo em 5 minutos", "Responder ao «quanto custa?» sem baixar o preço", "Separar o dinheiro do Estado do teu"], cta: "QUERO O GUIA E A CALCULADORA", photo: "/brand/thomas-hero.jpg", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "d", name: "D · Curiosidade (ecrã único)", angle: "Qual destes erros te custa clientes? (formulário de 1 passo)", form: { oneStep: true },
    landing: { layout: "focus", hero: { badge: "GUIA GRÁTIS", eyebrow: "PARA FREELANCERS · 13 PÁGINAS EM PDF", lines: ["QUAL DESTES", "7 ERROS"], accent: "te está a custar clientes?", lead: "Um guia de 13 páginas com os 7 erros que mantêm os freelancers entre meses cheios e meses vazios, e **o que fazer em vez de cada um.** Lê-se num café.", bullets: ["Criar oportunidades todos os dias", "Vender sem baixar o preço", "Gerir o dinheiro que entra"], cta: "QUERO O GUIA GRÁTIS", photo: "/brand/thomas-hero.jpg", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "e", name: "E · Método + conversa (design pessoal)", angle: "Guia + conversa de diagnóstico", booking: true,
    landing: {
      layout: "personal",
      hero: { badge: "GUIA + CONVERSA GRÁTIS", eyebrow: "PARA FREELANCERS", lines: ["O MÉTODO DE QUEM"], accent: "nunca tem meses vazios.", lead: "O guia com os 7 erros que te prendem entre meses cheios e meses vazios **e uma conversa de diagnóstico comigo, sem custos**, para saíres com as 3 prioridades do teu negócio.", bullets: ["O guia «Os 7 Erros do Freelancer» (13 páginas)", "Uma conversa de diagnóstico comigo, sem custos", "3 prioridades claras para os próximos 90 dias"], cta: "QUERO O GUIA E A CONVERSA", note: "Depois de deixares os contactos, escolhes logo a hora da conversa." },
      exec: {
        cover: `${STORAGE}/freelancer-capa.jpg`,
        stats: [["10", "perguntas de autodiagnóstico"], ["3", "scripts prontos a usar"], ["1", "calculadora do preço mínimo"]],
        stages: { eyebrow: "ANTES DE MAIS", title: "Em que grupo", accent: "estás tu?", intro: "O autodiagnóstico do guia põe-te num destes três grupos. **Cada um tem um primeiro passo diferente.**",
          cols: [
            { name: "0 a 2 erros", rows: [["O problema", "Volume: poucas conversas com clientes"], ["O primeiro passo", "Um ritual diário para gerar oportunidades"], ["O risco", "Meses vazios depois de meses cheios"]] },
            { name: "3 a 4 erros", tag: "O mais comum", rows: [["O problema", "Dinheiro na mesa em cada venda"], ["O primeiro passo", "O «quanto custa?» e os descontos"], ["O risco", "Trabalhar muito e faturar pouco"]] },
            { name: "5 a 7 erros", rows: [["O problema", "Muito trabalho para pouco dinheiro"], ["O primeiro passo", "Rever o preço e a oferta"], ["O risco", "Esgotar-te antes de crescer"]] },
          ] },
        numbers: { eyebrow: "A CONTA QUE NINGUÉM FAZ", title: "1.500 € limpos por mês?", accent: "Cobra pelo menos 31 €/hora.", before: ["25 €", "o que muitos cobram por hora"], after: ["31 €", "o preço mínimo real"], delta: "+24% sem trabalhar mais horas", cols: ["A conta", "", "Valor"],
          rows: [["Salário que queres levar para casa", "", "1.500 €"], ["Despesas do negócio", "", "400 €"], ["IRS e Segurança Social (cerca de 25%)", "", "≈ 630 €"], ["Horas faturáveis por mês", "", "80 h"], ["Preço mínimo por hora", "", "31 €"]],
          text: "Exemplo com números redondos. **A calculadora do guia faz esta conta com os teus.**" },
      },
    } },
  { key: "f", name: "F · Versão curta", angle: "Menos texto: título, uma frase e o formulário", form: { oneStep: true }, landing: { layout: "short", hero: {"eyebrow": "PARA FREELANCERS", "lines": ["CLIENTES QUE PAGAM BEM,"], "accent": "todos os meses.", "lead": "Os 7 erros que mantêm freelancers talentosos com a agenda vazia, e como os corrigir. **PDF grátis.**", "cta": "QUERO O GUIA GRÁTIS", "note": "Grátis. Chega ao teu WhatsApp e ao teu email."} as Landing["hero"] } },
];

/* ---------------- Diagnóstico dos freelancers (/diagnostico) ---------------- */
const PROFILES: Profile[] = [
  { key: "bombeiro", name: "O Bombeiro", tagline: "Apagas fogos o dia todo e só procuras clientes quando o trabalho acaba.",
    text: "Quando estás cheio, vendas ficam para depois. Quando o projeto acaba, começa a corrida. É daqui que nascem os meses vazios.",
    fix: "Reserva 45 minutos por dia, todos os dias, para gerar oportunidades, sobretudo quando estás cheio. O guia mostra como (erro n.º 1)." },
  { key: "artista", name: "O Artista", tagline: "Fazes um trabalho excelente, mas foges de falar de preço e de vender.",
    text: "O teu trabalho fala por ti, mas o preço não. Mandas valores baixos para não ouvir um não, e o «quanto custa?» é o pior momento da conversa.",
    fix: "Calcula o teu preço mínimo e troca o «são 350 €» por 3 perguntas antes de falar de valores. Está tudo no guia (erros n.º 3 e 4)." },
  { key: "simpatico", name: "O Simpático", tagline: "Dizes sim a tudo, dás descontos e trabalhas mais do que cobras.",
    text: "Os clientes adoram-te, e é por isso que pedem sempre mais. Os extras que não cobras e os descontos que dás são o teu maior custo escondido.",
    fix: "Decide antes de cada conversa até onde podes ir e o que tiras em troca. Se o valor desce, o âmbito também desce (erro n.º 6)." },
  { key: "estratega", name: "O Estratega", tagline: "Já tens método. Estás pronto para subir o preço e escolher clientes.",
    text: "Vendes com intenção, tens ritmo e sabes os teus números. O próximo salto não é trabalhar mais: é cobrar mais e escolher melhor com quem trabalhas.",
    fix: "Revê o preço a cada 6 meses e sobe sempre que a agenda passe dos 80%. O guia ajuda-te a afinar os detalhes." },
];

export const QUIZ_VARIANTS: Variant[] = [
  { key: "a", name: "A · Pecados", angle: "Quantos pecados cometes? (atual)" },
  { key: "b", name: "B · Nota (design claro)", angle: "Qual é a tua nota como vendedor? (0 a 100)", quiz: { result_mode: "score", label: "Pergunta" },
    landing: { layout: "editorial", hero: { eyebrow: "DIAGNÓSTICO GRÁTIS + GUIA DE OFERTA", lines: ["QUAL É A TUA", "NOTA"], accent: "como vendedor?", lead: "7 perguntas, 2 minutos. Recebes uma **nota de 0 a 100**, o teu ponto mais fraco e, de oferta, o guia com o passo a passo para o corrigir.", cta: "VER A MINHA NOTA", photo: "/brand/thomas-hero.jpg", note: "Grátis. Sem registo para começar. No fim recebes o guia «Os 7 Erros do Freelancer» de oferta." } } },
  { key: "c", name: "C · Rápido (ecrã único)", angle: "60 segundos, 4 perguntas, o teu erro n.º 1",
    quiz: { result_mode: "top", label: "Pergunta", minutes: 1,
      areas: [
        { key: "rezar", name: "Rezar para que os clientes apareçam", low: "Os clientes só aparecem quando paras de trabalhar neles, e é aí que nascem os meses vazios. Reserva 45 minutos por dia para gerar oportunidades, mesmo (sobretudo) quando estás cheio.", mid: "Já fazes alguma coisa, mas sem ritmo. Transforma-a num bloco fixo na agenda.", high: "Tens ritmo. Mede de onde vêm os clientes e reforça o melhor canal." },
        { key: "preco", name: "Copiar o preço do vizinho", low: "O preço dos outros não paga as tuas contas. Calcula o teu preço mínimo: custos, impostos, férias e o salário que queres, e nunca vendas abaixo dele.", mid: "Fizeste contas às horas, mas falta o resto: impostos, meses fracos, férias.", high: "Tens um preço pensado. Revê-o a cada 6 meses." },
        { key: "350", name: "Responder “são 350€” ao “quanto custa?”", low: "O preço sem contexto é sempre caro. Responde com perguntas e leva a conversa para uma chamada antes de falares de valores.", mid: "Já explicas o que está incluído, mas ainda falas de preço cedo demais.", high: "Conduzes bem a conversa. Afina as perguntas." },
        { key: "desconto", name: "Dar desconto porque pediram", low: "Baixar o preço à primeira ensina o cliente que o teu preço era mentira. Se o valor desce, o âmbito também desce.", mid: "Às vezes seguras o preço, às vezes não. Decide antes da conversa até onde podes ir.", high: "Defendes o teu preço. Continua." },
      ],
      questions: [
        { area: "rezar", text: "Quando estás cheio de trabalho, o que fazes para arranjar os próximos clientes?", options: [{ label: "Nada — não tenho tempo", points: 0 }, { label: "Respondo a quem me aparece", points: 1 }, { label: "Publico qualquer coisa quando me lembro", points: 2 }, { label: "Tenho um bloco diário fixo para isso", points: 3 }] },
        { area: "preco", text: "Como chegaste ao teu preço?", options: [{ label: "Vi o que os outros cobram", points: 0 }, { label: "Pelo que acho que o cliente aceita", points: 1 }, { label: "Fiz contas às horas", points: 2 }, { label: "Calculei o meu preço mínimo com impostos, custos e férias", points: 3 }] },
        { area: "350", text: "Perguntam-te «quanto custa?». Tu…", options: [{ label: "Digo logo o preço", points: 0 }, { label: "Mando a tabela de preços", points: 1 }, { label: "Digo que depende e explico", points: 2 }, { label: "Faço perguntas e proponho uma chamada antes de falar de valores", points: 3 }] },
        { area: "desconto", text: "O cliente pede desconto. Tu…", options: [{ label: "Dou, para não o perder", points: 0 }, { label: "Dou um pouco e fico a pensar nisso", points: 1 }, { label: "Explico o valor e às vezes mantenho", points: 2 }, { label: "Mantenho o preço e, se fizer sentido, ajusto o âmbito", points: 3 }] },
      ] },
    landing: { layout: "focus", hero: { eyebrow: "DIAGNÓSTICO GRÁTIS + GUIA DE OFERTA", lines: ["60 SEGUNDOS"], accent: "para saberes o que falha.", lead: "4 perguntas rápidas. Descobres **o erro que mais te está a custar clientes** e recebes de oferta o guia com a correção.", cta: "COMEÇAR (60 SEGUNDOS)", photo: "/brand/thomas-hero.jpg", note: "Grátis. Sem registo para começar. No fim recebes o guia «Os 7 Erros do Freelancer» de oferta." } } },
  { key: "d", name: "D · Dinheiro", angle: "Quanto dinheiro estás a deixar na mesa? (€ por mês)",
    quiz: { result_mode: "money", label: "Pergunta", minutes: 2, money: [
      { key: "price", text: "Quanto cobras, em média, por hora de trabalho?", options: [{ label: "Menos de 20 €", value: 15 }, { label: "20 a 30 €", value: 25 }, { label: "30 a 45 €", value: 37 }, { label: "Mais de 45 €", value: 50 }] },
      { key: "hours", text: "Quantas horas por semana faturas mesmo a clientes?", options: [{ label: "Menos de 10", value: 8 }, { label: "10 a 20", value: 15 }, { label: "20 a 30", value: 25 }, { label: "Mais de 30", value: 32 }] },
      { key: "discount", text: "Em média, quanto desconto acabas por dar?", options: [{ label: "Nenhum", value: 0 }, { label: "Até 5%", value: 5 }, { label: "Entre 5% e 15%", value: 10 }, { label: "Mais de 15%", value: 20 }] },
      { key: "empty", text: "Quantos meses fracos (quase sem trabalho) tens por ano?", options: [{ label: "Nenhum", value: 0 }, { label: "Um", value: 1 }, { label: "Dois ou três", value: 2.5 }, { label: "Quatro ou mais", value: 4 }] },
      { key: "lost", text: "Quantas propostas te ficam sem resposta por mês?", options: [{ label: "Nenhuma", value: 0 }, { label: "Uma", value: 1 }, { label: "Duas ou três", value: 2.5 }, { label: "Quatro ou mais", value: 4 }] },
    ] },
    landing: { hero: { eyebrow: "DIAGNÓSTICO GRÁTIS + GUIA DE OFERTA", lines: ["QUANTO DINHEIRO"], accent: "estás a deixar na mesa?", lead: "5 perguntas com os teus números. No fim vês **quanto estás a perder por mês**, de onde vem a fuga e recebes de oferta o guia para a fechar.", cta: "CALCULAR O QUE PERCO", photo: "/brand/thomas-hero.jpg", note: "Grátis. Sem registo para começar. No fim recebes o guia «Os 7 Erros do Freelancer» de oferta." } } },
  { key: "e", name: "E · Perfil (design pessoal)", angle: "Que tipo de freelancer és tu? (4 perfis)",
    quiz: { result_mode: "profile", label: "Pergunta", minutes: 2, profiles: PROFILES, profile_questions: [
      { text: "Quando estás cheio de trabalho…", options: [{ label: "Esqueço os próximos clientes até acabar", profile: "bombeiro" }, { label: "Concentro-me em fazer o melhor trabalho possível", profile: "artista" }, { label: "Aceito mais um projeto, mesmo apertado", profile: "simpatico" }, { label: "Mantenho o meu bloco de vendas na agenda", profile: "estratega" }] },
      { text: "Pedem-te um orçamento. Tu…", options: [{ label: "Dou logo um bom preço para não o perder", profile: "simpatico" }, { label: "Faço perguntas antes e marco uma chamada", profile: "estratega" }, { label: "Respondo quando tiver um tempo livre", profile: "bombeiro" }, { label: "Fico desconfortável e mando um valor baixo", profile: "artista" }] },
      { text: "O cliente diz «está caro»…", options: [{ label: "Fico ofendido, mas não sei defender o valor", profile: "artista" }, { label: "Não tenho tempo para negociar, aceito", profile: "bombeiro" }, { label: "Ajusto o âmbito, não o preço", profile: "estratega" }, { label: "Dou desconto", profile: "simpatico" }] },
      { text: "De onde vêm os teus clientes?", options: [{ label: "De canais que trabalho todas as semanas", profile: "estratega" }, { label: "Amigos e conhecidos que me pedem favores", profile: "simpatico" }, { label: "Pelo portfólio e pelo boca-a-boca", profile: "artista" }, { label: "Aparecem quando calha", profile: "bombeiro" }] },
      { text: "No fim do mês, o teu dinheiro…", options: [{ label: "Nunca sei bem quanto entrou", profile: "bombeiro" }, { label: "Fica aquém, por causa dos extras que não cobrei", profile: "simpatico" }, { label: "Está separado: impostos, despesas e salário", profile: "estratega" }, { label: "Chega, mas trabalho mais horas do que devia", profile: "artista" }] },
      { text: "O que mais te cansa no teu trabalho?", options: [{ label: "Ter de me vender", profile: "artista" }, { label: "Correr atrás do prejuízo", profile: "bombeiro" }, { label: "Clientes que pedem sempre mais", profile: "simpatico" }, { label: "Nada de especial: quero crescer", profile: "estratega" }] },
    ] },
    landing: { layout: "personal", hero: { eyebrow: "DIAGNÓSTICO GRÁTIS + GUIA DE OFERTA", lines: ["QUE TIPO DE", "FREELANCER"], accent: "és tu?", lead: "6 perguntas sobre como trabalhas. Descobres o teu **perfil de vendedor**, o que está a travar o teu crescimento e recebes de oferta o guia com o passo a passo.", cta: "DESCOBRIR O MEU PERFIL", photo: "/brand/thomas-hero.jpg", note: "Grátis. Sem registo para começar. No fim recebes o guia «Os 7 Erros do Freelancer» de oferta." } } },
  { key: "f", name: "F · Versão curta", angle: "Menos texto: título, uma frase e o formulário", landing: { layout: "short", hero: {"eyebrow": "PARA FREELANCERS · 2 MINUTOS", "lines": ["QUANTOS DOS 7 PECADOS"], "accent": "estás a cometer?", "lead": "7 perguntas rápidas. Vês já o que te está a custar clientes e recebes o guia para o corrigir.", "cta": "FAZER O TESTE", "note": "Grátis. Sem registo para começar."} as Landing["hero"] } },
];

/* ---------------- PME e diretores comerciais (equipas.thomasfaria.pt) ---------------- */
const yn = [{ label: "Sim", points: 0 }, { label: "Não", points: 1 }];
export const PME_VARIANTS: Variant[] = [
  { key: "a", name: "A · Previsibilidade", angle: "Vendas previsíveis, sem depender de ti (atual)" },
  { key: "b", name: "B · Dono-vendedor (design claro)", angle: "Para de vender pela equipa (capa do ebook)",
    landing: { layout: "editorial", hero: { badge: "GUIA GRÁTIS", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS", lines: ["PARA DE", "VENDER"], accent: "pela equipa.", lead: "Vendas imprevisíveis não são azar. **São falta de sistema.** Os 7 erros que mantêm PME com boas equipas presas entre meses bons e meses maus, e como os corrigir.", bullets: ["Deixar de ser tu a fechar os negócios importantes", "Saber quanto vais faturar nos próximos 60 dias", "Proteger a margem com regras de comissões e descontos"], cta: "QUERO O GUIA GRÁTIS", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "c", name: "C · Previsão (design preto)", angle: "Quanto vais faturar nos próximos 60 dias?",
    landing: { exec: null, hero: { badge: "GUIA GRÁTIS", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS", lines: ["QUANTO VAIS", "FATURAR"], accent: "nos próximos 60 dias?", photo: "/brand/thomas-hero.jpg", lead: "Se a resposta é «depende», a empresa está a conduzir de olhos fechados. O guia mostra os 7 erros que tornam as vendas imprevisíveis e **como prever com números, não com palpites.**", bullets: ["A previsão ponderada do pipeline", "As 3 regras para o CRM deixar de mentir", "A reunião comercial de 30 minutos que muda o mês"], cta: "QUERO O GUIA GRÁTIS", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "d", name: "D · Margem (ecrã único)", angle: "Cada desconto de 10% custa-te 33% da margem", form: { oneStep: true },
    landing: { layout: "focus", hero: { badge: "GUIA GRÁTIS", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS", lines: ["CADA DESCONTO", "DE 10%"], accent: "custa-te 33% da margem.", lead: "Com comissão sobre a faturação, o desconto quase não custa nada ao comercial e custa muito à empresa. O guia mostra os 7 erros que comem a margem e tornam as vendas imprevisíveis, e **como os corrigir com a tua equipa.**", bullets: ["Comissões sobre a margem, não sobre a faturação", "Escalões de desconto, sempre com contrapartida", "Previsão de vendas a 60 dias"], cta: "QUERO O GUIA GRÁTIS", note: "Grátis. Chega ao teu WhatsApp e ao teu email em segundos." } } },
  { key: "e", name: "E · Autodiagnóstico", angle: "A tua máquina comercial está a rodar? (10 perguntas online)",
    quiz: { result_mode: "stages", label: "Pergunta", minutes: 3,
      areas: [{ key: "maquina", name: "Máquina comercial", low: "", mid: "", high: "" }],
      levels: [{ min: 0, name: "", text: "" }],
      questions: [
        "Continuas a ser tu a fechar os negócios mais importantes?", "Há um comercial que faz quase metade das vendas da empresa?", "Há meses bons e meses maus sem que ninguém saiba explicar porquê?",
        "Não sabes, de cor, a taxa de conversão de proposta em venda?", "Na tua empresa diz-se que «as leads não prestam»?", "Há leads que esperam mais de uma hora pela primeira resposta?",
        "Se perguntares «quanto vamos faturar nos próximos 60 dias?», a resposta é um palpite?", "As comissões são calculadas sobre a faturação, e não sobre a margem?", "Cada comercial decide os descontos que dá?", "Não há uma reunião comercial semanal, curta, com números?",
      ].map((text) => ({ area: "maquina", text, options: yn })) },
    landing: { hero: { badge: "AUTODIAGNÓSTICO GRÁTIS + GUIA", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS", lines: ["A TUA MÁQUINA", "COMERCIAL"], accent: "está a rodar?", lead: "O autodiagnóstico do guia, online: **10 perguntas de sim ou não, 3 minutos.** No fim sabes se as vendas dependem de ti, de duas ou três pessoas ou de um sistema, e recebes o guia completo.", bullets: ["Resultado imediato, com o teu estágio", "O primeiro passo para o teu caso", "O guia «Os 7 Erros das Vendas Imprevisíveis» de oferta"], cta: "FAZER O AUTODIAGNÓSTICO", note: "Grátis. No fim recebes o guia completo no WhatsApp e no email." } } },
  { key: "f", name: "F · Conversa direta (design pessoal)", angle: "Conversa de diagnóstico + guia (vai logo para a agenda)", booking: true,
    landing: { layout: "personal", hero: { badge: "CONVERSA GRÁTIS + GUIA", eyebrow: "PARA DONOS DE PME E DIRETORES COMERCIAIS", lines: ["UMA CONVERSA"], accent: "para veres onde as vendas travam.", lead: "**Uma conversa de diagnóstico comercial comigo, sem custos.** Olhamos para os teus números e para a forma como a equipa vende, e sais com o primeiro passo para pôr a máquina a rodar. Recebes também o guia.", bullets: ["Escolhes a hora logo a seguir", "Olhamos para os teus números e para a equipa", "Recebes o guia «Os 7 Erros das Vendas Imprevisíveis»"], cta: "QUERO MARCAR A CONVERSA", note: "Depois de deixares os contactos, escolhes logo a hora na agenda." } } },
  { key: "g", name: "G · Versão curta", angle: "Menos texto: título, uma frase e o formulário", form: { oneStep: true }, landing: { layout: "short", hero: {"eyebrow": "PARA DONOS DE PME E DIRETORES COMERCIAIS", "lines": ["VENDAS PREVISÍVEIS,"], "accent": "sem depender de ti.", "lead": "Os 7 erros que prendem as PME entre meses bons e meses maus, e como os corrigir. **PDF grátis.**", "cta": "QUERO O GUIA GRÁTIS", "note": "Grátis. Chega ao teu WhatsApp e ao teu email."} as Landing["hero"] } },
];

/** Textos do resultado do autodiagnóstico das PME (variante E) */
export const PME_STAGES: Record<string, { text: string; next: string }> = {
  "Depende do dono": { text: "As vendas acontecem pelo teu esforço. A boa notícia: é onde as primeiras mudanças dão resultado mais depressa.", next: "Começa pelo erro n.º 1 do guia: escreve as 3 decisões comerciais que hoje só tu tomas e decide a quem as passas, e com que regra." },
  "Depende de pessoas": { text: "Há estrutura, mas o resultado vive de duas ou três pessoas. Se uma sai, o ano estraga-se. É o perfil mais comum.", next: "Começa pelos erros n.º 2 e 4: calcula as tuas três taxas de conversão e faz a primeira previsão ponderada a 60 dias." },
  "Depende do sistema": { text: "Tens máquina. O próximo salto está em afinar a margem, a carteira e o ritmo, para crescer sem perder o controlo.", next: "Começa pelos erros n.º 5 e 6: comissões sobre a margem e escalões de desconto com contrapartida." },
};
