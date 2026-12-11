/**
 * Casos de uso (camada de aplicação): quando e o quê enviar automaticamente.
 * Usam só o serviço de envio, o repositório e os textos; não sabem que fornecedor está por trás.
 */
import { internalSecret } from "@/lib/stripe";
import { errorText } from "./domain";
import { channelReady } from "./registry";
import { messagingRepo, type ClaimedBooking } from "./repository";
import { send } from "./service";
import { bookingConfirmation, bookingReminder, podcastMessage, type PodcastStepKey } from "./templates";

export type JobReport = { readonly sent: number; readonly failed: number; readonly errors: readonly string[] };
const EMPTY: JobReport = { sent: 0, failed: 0, errors: [] };
const merge = (a: JobReport, b: JobReport): JobReport => ({ sent: a.sent + b.sent, failed: a.failed + b.failed, errors: [...a.errors, ...b.errors].slice(0, 10) });

/** Horas em que o WhatsApp automático pode sair (hora de Lisboa): nada de mensagens à noite */
export function withinSendingHours(now: Date, from = 9, to = 21): boolean {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Lisbon", hour: "numeric", hour12: false }).format(now));
  return h >= from && h < to;
}

/** Logo a seguir ao pedido de um lead magnet: envia o guia por WhatsApp para o número que a pessoa deixou */
export async function sendMagnetGuide(responseId: string): Promise<boolean> {
  if (!channelReady("whatsapp")) return false;
  const m = await messagingRepo.claimMagnetWhatsApp(responseId);
  if (!m) return false;
  const r = await send({ channel: "whatsapp", to: m.to, text: m.body });
  await messagingRepo.magnetWhatsAppResult(responseId, m.id, r.ok ? null : r.error);
  return r.ok;
}

async function sendBookingMessages(secret: string, orgName: string, items: readonly ClaimedBooking[]): Promise<JobReport> {
  let report = EMPTY;
  for (const b of items) {
    const info = { name: b.name, startsAt: b.startsAt, meetUrl: b.meetUrl, orgName };
    const body = b.kind === "confirmation" ? bookingConfirmation(info) : bookingReminder(info);
    const r = await send({ channel: "whatsapp", to: b.phone, text: body });
    const error = r.ok ? null : r.error;
    await messagingRepo.log(secret, { contactId: b.contactId, dealId: b.dealId, to: b.phone, body, error,
      summary: b.kind === "confirmation" ? "Automático: confirmação da reunião enviada por WhatsApp" : "Automático: lembrete da reunião enviado por WhatsApp" });
    report = merge(report, r.ok ? { sent: 1, failed: 0, errors: [] } : { sent: 0, failed: 1, errors: [error ?? "Erro"] });
  }
  return report;
}

/** Logo a seguir a uma marcação na agenda: confirmação por WhatsApp */
export async function sendBookingConfirmation(bookingId: string): Promise<void> {
  const secret = internalSecret();
  if (!secret || !channelReady("whatsapp")) return;
  const { orgName, items } = await messagingRepo.claimBookings(secret, bookingId);
  await sendBookingMessages(secret, orgName, items);
}

/**
 * Corre a cada 15 minutos (função agendada do Netlify → /api/cron/messages):
 * lembretes das reuniões das próximas 24 horas e, se ligado nas Definições, as mensagens das sequências.
 */
export async function runScheduledMessages(secret: string, now: Date): Promise<JobReport> {
  if (!channelReady("whatsapp") || !withinSendingHours(now)) return EMPTY;
  const { orgName, items } = await messagingRepo.claimBookings(secret, null);
  let report = await sendBookingMessages(secret, orgName, items);
  for (const m of await messagingRepo.claimDueSequenceMessages(secret, 20)) {
    const r = await send({ channel: "whatsapp", to: m.to, text: m.body });
    try { await messagingRepo.outboxResult(secret, m.id, r.ok ? null : r.error); }
    catch (e) { report = merge(report, { sent: 0, failed: 0, errors: [errorText(e, "Erro ao registar o envio")] }); }
    report = merge(report, r.ok ? { sent: 1, failed: 0, errors: [] } : { sent: 0, failed: 1, errors: [r.error] });
  }
  return report;
}

const PODCAST_STEPS: readonly string[] = ["c1", "d7", "d2", "day", "p1", "p3", "p7", "p14", "p21"];
const isPodcastStep = (s: string): s is PodcastStepKey => PODCAST_STEPS.includes(s);

/**
 * Corre a cada minuto: envia as mensagens do podcast «Conversas para Vencer» que já estão na hora.
 * Só dentro do horário de envio (9h–21h, Lisboa); fora dele ficam à espera da manhã seguinte.
 */
export async function runPodcastMessages(secret: string, now: Date): Promise<JobReport> {
  // Janela mais larga (8h–23h): a confirmação é pedida por ti ao marcar e não deve esperar pela manhã seguinte
  if (!channelReady("whatsapp") || !withinSendingHours(now, 8, 23)) return EMPTY;
  let report = EMPTY;
  for (const m of await messagingRepo.claimPodcast(secret, 20)) {
    if (!isPodcastStep(m.step)) { await messagingRepo.podcastResult(secret, m.id, "Mensagem desconhecida"); continue; }
    const r = await send({ channel: "whatsapp", to: m.to, text: podcastMessage(m.step, { name: m.name, recordingAt: m.recordingAt }) });
    try { await messagingRepo.podcastResult(secret, m.id, r.ok ? null : r.error); }
    catch (e) { report = merge(report, { sent: 0, failed: 0, errors: [errorText(e, "Erro ao registar o envio")] }); }
    report = merge(report, r.ok ? { sent: 1, failed: 0, errors: [] } : { sent: 0, failed: 1, errors: [r.error] });
  }
  return report;
}
