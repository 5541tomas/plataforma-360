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
