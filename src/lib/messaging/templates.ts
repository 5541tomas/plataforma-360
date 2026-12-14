/** Textos das mensagens automáticas de WhatsApp das marcações */
const LISBON = "Europe/Lisbon";
const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? "";

const when = (iso: string): { day: string; time: string } => {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("pt-PT", { timeZone: LISBON, weekday: "long", day: "numeric", month: "long" }).format(d),
    time: new Intl.DateTimeFormat("pt-PT", { timeZone: LISBON, hour: "2-digit", minute: "2-digit" }).format(d),
  };
};

export type BookingInfo = { readonly name: string; readonly startsAt: string; readonly meetUrl: string | null; readonly orgName: string };

export function bookingConfirmation(b: BookingInfo): string {
  const w = when(b.startsAt), hi = firstName(b.name);
  return [
    `Olá${hi ? ` ${hi}` : ""}! A nossa conversa está marcada para ${w.day}, às ${w.time}.`,
    b.meetUrl ? `Entras por este link: ${b.meetUrl}` : "Envio-te o link da videochamada antes da hora.",
    "Se precisares de mudar a hora, responde a esta mensagem.",
    "",
    b.orgName,
  ].join("\n");
}

export function bookingReminder(b: BookingInfo): string {
  const w = when(b.startsAt), hi = firstName(b.name);
  return [
    `Olá${hi ? ` ${hi}` : ""}, só para lembrar: falamos ${w.day}, às ${w.time}.`,
    b.meetUrl ? `O link: ${b.meetUrl}` : null,
    "Até já! Se surgir algum imprevisto, responde aqui e mudamos a hora.",
    "",
    b.orgName,
  ].filter((l): l is string => l !== null).join("\n");
}

/* ============================ Podcast «Conversas para Vencer» ============================ */
export type PodcastStepKey = "c1" | "d7" | "d2" | "day" | "p1" | "p3" | "p7" | "p14" | "p21";
export type PodcastInfo = { readonly name: string; readonly recordingAt: string };

const clock = (iso: string): string => when(iso).time.replace(":", "h");

/** Texto de cada mensagem do fluxo do podcast (próximo, sem link: o link é enviado à mão no dia) */
export function podcastMessage(step: PodcastStepKey, g: PodcastInfo): string {
  const w = when(g.recordingAt), hi = firstName(g.name), dia = w.day, hora = clock(g.recordingAt);
  const hello = `Olá ${hi}!`;
  switch (step) {
    case "c1":
      return `${hello} Fica marcada a nossa conversa para o «Conversas para Vencer»: ${dia} às ${hora}, online, com a duração de cerca de uma hora.\nNo dia envio-te o link. Se precisares de mudar alguma coisa, diz-me. Obrigado por aceitares!`;
    case "d7": {
      const late = (Date.parse(g.recordingAt) - Date.now()) / 864e5 < 6;
      return [
        `${hello} Só para confirmar: a nossa conversa é ${late ? "daqui a poucos dias" : "daqui a uma semana"}, ${dia} às ${hora}. Está tudo bem para ti?`,
        "",
        `Se tiveres uns minutos ${late ? "nos próximos dias" : "esta semana"}, gostava que pensasses em três coisas: como está o teu negócio hoje, quais são os teus objetivos comerciais para os próximos meses e o que, na tua opinião, te separa deles. Não precisas de preparar nada formal, só de refletir.`,
        "",
        "Para ajudar, deixo-te dois exercícios rápidos:",
        "• Escreve numa frase o que fazes e para quem: «Ajudo [quem] a [resultado] sem [a dor que mais os incomoda]».",
        "• Faz uma conta simples: quanto queres faturar por mês, qual é o valor médio de um cliente e de quantas conversas sai um cliente. Costuma mostrar logo onde está o verdadeiro obstáculo.",
        "",
        "Traz o que descobrires. Dá muito boa conversa.",
      ].join("\n");
    }
    case "d2":
      return [
        `${hello} Falta pouco: ${dia} às ${hora}.`,
        "",
        "Se sentires alguma ansiedade, podes relaxar. É apenas uma conversa entre duas pessoas que querem falar de negócios com honestidade. Não há respostas certas ou erradas, e eu estarei lá para conduzir.",
        "Vamos falar como se estivéssemos a tomar um café.",
        "",
        "Uma ideia para levares: o talento raramente é o problema, o que costuma faltar é método.",
        "Se houver um momento em que o teu negócio funcionou muito bem, pensa no que fizeste de diferente. Qualquer imprevisto, diz-me.",
      ].join("\n");
    case "day":
      return `Bom dia ${hi}! Hoje é o grande dia e estou mesmo entusiasmado com a nossa conversa. Vai ser uma hora muito boa, e tenho a certeza de que quem ouvir vai aprender muito contigo. Logo mais envio-te o link. Até já!`;
    case "p1":
      return [
        `${hello} Obrigado pela conversa de ontem, gostei muito. Se puderes, escolhe só uma ideia que surgiu e faz dela a tua ação desta semana. Uma só: é mais eficaz do que tentar mudar tudo ao mesmo tempo.`,
        "Diz-me qual escolheste, para te ajudar no que conseguir.",
        "",
        "Ps: se conseguires, envia-me o teu feedback sobre a nossa conversa, por escrito ou em vídeo. É mesmo importante para mim, e se me deixares usá-lo como testemunho, ainda melhor.",
      ].join("\n");
    case "p3":
      return [
        hello,
        "Uma ideia que costuma mudar muita coisa: deixar de vender horas e passar a vender resultados. Pega no teu serviço ou produto mais vendido e escreve-o assim: «Em [prazo], entrego [resultado] por [preço]».",
        "Se puderes, oferece 3 opções (essencial, recomendada e premium): quase todos escolhem a do meio.",
        "E quando disserem «está caro», em vez de baixares o preço, retira alguma coisa do que está incluído.",
      ].join("\n");
    case "p7":
      return [
        `${hello} Muitos negócios só procuram clientes quando estão sem trabalho, e depois vivem em montanha-russa. A solução é um ritmo mínimo, mesmo nas semanas cheias: 5 mensagens por semana a contactos antigos, só para saber como estão, e pedir uma recomendação no fim de cada trabalho bem feito: «Conheces mais alguém que esteja a passar pelo mesmo?». Experimenta esta semana.`,
        "",
        "E já que falamos de recomendações, deixo-te o meu pedido: conheces alguém que gostasses de ver no «Conversas para Vencer»? Um empresário ou profissional com uma boa história para contar. Se te lembrares de alguém, diz-me o nome e, se puderes, apresenta-nos. Ajuda-me muito!",
      ].join("\n");
    case "p14":
      return [
        `${hello} Duas ideias para organizares as vendas.`,
        "Primeiro, nas reuniões, fala 30% e ouve 70%, e pergunta: o que te fez procurar ajuda agora? O que acontece se não resolveres nos próximos 3 meses? Quem mais decide? Segundo, bloqueia 2 horas por semana só para vendas: segunda a rever as oportunidades, sexta a fazer seguimentos.",
        "O que não está escrito, esquece-se.",
      ].join("\n");
    case "p21":
      return [
        `${hello} Já passaram umas semanas desde a nossa conversa.`,
        "Se quiseres, marcamos 30 minutos para vermos o teu negócio com calma: onde estás, as 3 prioridades para os próximos 90 dias e saíres com um plano escrito.",
        "Sem compromisso, e só se fizer sentido para ti. Diz-me se te dá jeito.",
      ].join("\n");
  }
}
