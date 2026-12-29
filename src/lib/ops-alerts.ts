/** Avisos operacionais ao dono: resposta de uma lead no WhatsApp e WhatsApp desligado. */
import { emailConfigured, sendEmail } from "@/lib/email";
import { channelReady, providerFor } from "@/lib/messaging";
import { rpcArgs } from "@/lib/supabase/rpc";
import { anonClient } from "@/lib/supabase/anon";
import { appBase } from "@/lib/after-submit";

type Sender = { org_name: string; from_name: string; from_email: string; reply_to: string | null };
const isRec = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === "string" && v ? v : null);
const senderOf = (v: unknown): Sender | null => isRec(v) && str(v.org_name) && str(v.from_email)
  ? { org_name: String(v.org_name), from_name: str(v.from_name) ?? "Plataforma 360", from_email: String(v.from_email), reply_to: str(v.reply_to) } : null;

async function mail(to: string, s: Sender, base: string, subject: string, text: string) {
  await sendEmail({ to, subject, text, outboxId: "00000000-0000-0000-0000-000000000000", base, orgName: s.org_name, sender: { from_name: "Plataforma 360", from_email: s.from_email, reply_to: s.reply_to }, internal: true });
}

/** Chamado pelo webhook: se a base de dados pediu aviso, envia o email «X respondeu no WhatsApp» */
export async function notifyReply(result: unknown, base: string): Promise<void> {
  if (!emailConfigured() || !isRec(result) || !isRec(result.alert)) return;
  const a = result.alert, s = senderOf(result.sender), to = str(a.to);
  if (!s || !to) return;
  const name = str(a.name) ?? "Um contacto", app = appBase(base);
  const chat = str(a.chat);
  await mail(to, s, base, `${name} respondeu no WhatsApp`, [
    `${name} escreveu-te no WhatsApp:`, "", `«${str(a.text) ?? "(mensagem sem texto)"}»`, "",
    "Responde nos próximos minutos: é quando a lead está mais atenta.", "",
    `Abrir a conversa: ${app}/crm/conversas${chat ? `?c=${encodeURIComponent(chat)}` : ""}`, "", "— Plataforma 360"].join("\n"));
}

/**
 * Corre a cada minuto: vê se o WhatsApp está ligado. Se cair, avisa por email (no máximo de 6 em 6 horas);
 * quando volta, reenvia as mensagens do podcast que falharam por causa disso e avisa.
 */
export async function checkWhatsAppHealth(secret: string, base: string): Promise<string> {
  const p = providerFor("whatsapp");
  if (!p || !channelReady("whatsapp")) return "sem WhatsApp configurado";
  const h = await p.health();
  const ok = h.state === "ready";
  const { data, error } = await anonClient().rpc("wa_health", rpcArgs("wa_health", { p_secret: secret, p_ok: ok }));
  if (error) throw new Error(error.message);
  if (!isRec(data) || !emailConfigured()) return ok ? "ok" : "em baixo";
  const s = senderOf(data.sender), to = str(data.to), app = appBase(base);
  if (!s || !to) return ok ? "ok" : "em baixo";
  if (!ok && data.alert === true) {
    const detail = "detail" in h ? h.detail : "";
    await mail(to, s, base, "O WhatsApp da plataforma está desligado", [
      "O WhatsApp deixou de estar ligado e as mensagens automáticas (guias, lembretes, podcast) não estão a sair.", "",
      detail ? `Estado: ${detail}` : "", "", `Religa em: ${app}/definicoes (WhatsApp → Ligar, lê o QR code).`,
      "As mensagens que falharem entretanto são reenviadas sozinhas quando voltar.", "", "— Plataforma 360"].filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n"));
    return "alerta enviado";
  }
  if (ok && data.recovered === true) {
    const n = Number(data.retried ?? 0);
    await mail(to, s, base, "O WhatsApp voltou a estar ligado", [
      "O WhatsApp está outra vez ligado.", n ? `Reenviei ${n} mensagem(ns) do podcast que tinham falhado.` : "Não havia mensagens do podcast por reenviar.", "", "— Plataforma 360"].join("\n"));
    return "recuperado";
  }
  return ok ? "ok" : "em baixo";
}
