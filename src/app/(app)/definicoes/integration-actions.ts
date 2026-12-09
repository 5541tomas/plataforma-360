"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getContext } from "@/lib/context";
import { emailConfigured, sendEmail, DEFAULT_SENDER } from "@/lib/email";
import { headers } from "next/headers";
import { jsonObject, type JsonObject } from "@/lib/json";
import { send } from "@/lib/messaging";
import { normalizePhone } from "@/lib/whatsapp";
import { openWaClient } from "@/lib/messaging/providers/openwa";
import { webhookSecret, webhookUrl } from "@/lib/messaging/webhook";

async function mergeSettings(key: string, value: JsonObject) {
  const ctx = await getContext();
  const supabase = await createClient();
  const { data } = await supabase.from("organizations").select("settings").eq("id", ctx.org.id).single();
  const settings = jsonObject(data?.settings);
  await supabase.from("organizations").update({ settings: { ...settings, [key]: { ...jsonObject(settings[key]), ...value } } }).eq("id", ctx.org.id);
  revalidatePath("/definicoes");
}

export async function savePayments(formData: FormData) {
  const pct = Math.min(100, Math.max(0, Math.round(Number(formData.get("deposit_pct") ?? 50))));
  const mbway = String(formData.get("mbway") ?? "").replace(/[^\d+ ]/g, "").trim().slice(0, 20);
  await mergeSettings("payments", { enabled: formData.get("pay_enabled") === "on", deposit_pct: pct, mbway: mbway || null });
}

export async function saveDigest(formData: FormData) {
  const email = String(formData.get("digest_email") ?? "").trim();
  await mergeSettings("digest", { enabled: formData.get("digest_enabled") === "on", email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : null });
}

export async function saveNotify(formData: FormData) {
  await mergeSettings("notify", { leads: formData.get("leads") === "on" });
}

/** Gera a chave interna (mostrada uma única vez) */
export async function generateInternalKey(): Promise<{ key?: string; error?: string }> {
  const ctx = await getContext();
  if (ctx.role !== "owner" && ctx.role !== "admin") return { error: "Só o dono pode gerar a chave." };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("generate_internal_secret", { p_org: ctx.org.id });
  if (error) return { error: error.message };
  revalidatePath("/definicoes");
  return { key: data as string };
}

export async function sendTestEmail(): Promise<{ ok: boolean; message: string }> {
  const ctx = await getContext();
  if (!emailConfigured()) return { ok: false, message: "Falta a RESEND_API_KEY no Netlify." };
  const h = await headers();
  const base = `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  try {
    await sendEmail({ to: ctx.email, subject: "Teste da Plataforma 360", text: `Olá ${ctx.name.split(" ")[0]},\n\nSe estás a ler isto, o envio de email está a funcionar. Os emails que aprovares na fila passam a sair sozinhos.\n\n— Plataforma 360`, outboxId: "00000000-0000-0000-0000-000000000000", base, orgName: ctx.org.name, sender: DEFAULT_SENDER, internal: true });
    return { ok: true, message: `Enviado para ${ctx.email}. Vê a tua caixa de entrada.` };
  } catch (e) { return { ok: false, message: e instanceof Error ? e.message : "Erro ao enviar" }; }
}

export async function saveWhatsApp(formData: FormData) {
  await mergeSettings("whatsapp", { auto: formData.get("wa_auto") === "on" });
}

/** Mensagem de teste pelo servidor OpenWA, para um número à escolha */
export async function sendTestWhatsApp(phone: string): Promise<{ ok: boolean; message: string }> {
  const ctx = await getContext();
  if (!normalizePhone(phone)) return { ok: false, message: "Escreve um número válido (ex.: 912 345 678)." };
  const r = await send({ channel: "whatsapp", to: phone, text: `Olá ${ctx.name.split(" ")[0]}! Se estás a ler isto, o WhatsApp automático da Plataforma 360 está a funcionar.` });
  return r.ok ? { ok: true, message: "Enviado. Vê o WhatsApp desse número." } : { ok: false, message: r.error };
}

export type WhatsAppLink =
  | { readonly state: "not_configured" | "error"; readonly message: string }
  | { readonly state: "qr"; readonly qr: string | null; readonly message: string }
  | { readonly state: "ready"; readonly message: string }
  | { readonly state: "waiting"; readonly message: string };

async function adminOnly(): Promise<string | null> {
  const ctx = await getContext();
  return ctx.role === "owner" || ctx.role === "admin" ? null : "Só o dono pode ligar ou desligar o WhatsApp.";
}

/** Lê o estado da ligação e, se estiver à espera, o QR para ler com o telemóvel */
export async function whatsappLinkState(): Promise<WhatsAppLink> {
  const denied = await adminOnly();
  if (denied) return { state: "error", message: denied };
  const client = openWaClient();
  if (!client) return { state: "not_configured", message: "Falta ligar o servidor (OPENWA_URL e OPENWA_API_KEY no Netlify)." };
  const s = await client.session();
  if (!s.ok) return { state: "error", message: s.message };
  if (!s.session) return { state: "waiting", message: "Número ainda por ligar." };
  if (s.session.status === "ready") return { state: "ready", message: `Ligado${s.session.phone ? ` ao ${s.session.phone}` : ""}.` };
  if (s.session.status === "qr_ready") {
    const q = await client.qr();
    return q.ok ? { state: "qr", qr: q.qr, message: "Abre o WhatsApp no telemóvel → Dispositivos ligados → Ligar um dispositivo, e lê este código." } : { state: "error", message: q.message };
  }
  if (s.session.status === "failed" || s.session.status === "disconnected") return { state: "waiting", message: "Desligado. Carrega em “Ligar o WhatsApp” para gerar um código novo." };
  return { state: "waiting", message: s.session.status === "authenticating" ? "A autenticar…" : "A preparar a ligação…" };
}

/** Cria/arranca a sessão no OpenWA e regista o webhook que traz as mensagens para a plataforma */
export async function connectWhatsApp(): Promise<WhatsAppLink> {
  const denied = await adminOnly();
  if (denied) return { state: "error", message: denied };
  const client = openWaClient();
  if (!client) return { state: "not_configured", message: "Falta ligar o servidor (OPENWA_URL e OPENWA_API_KEY no Netlify)." };
  const started = await client.ensureStarted();
  if (!started.ok) return { state: "error", message: started.message };
  const url = webhookUrl(), secret = webhookSecret();
  if (!url || !secret) return { state: "error", message: "Falta a APP_INTERNAL_SECRET ou o endereço do site no Netlify: as mensagens recebidas não chegariam à plataforma." };
  const hook = await client.ensureWebhook(url, secret);
  if (!hook.ok) return { state: "error", message: `O número liga, mas o webhook falhou: ${hook.message}` };
  return whatsappLinkState();
}

export async function disconnectWhatsApp(): Promise<WhatsAppLink> {
  const denied = await adminOnly();
  if (denied) return { state: "error", message: denied };
  const client = openWaClient();
  if (!client) return { state: "not_configured", message: "O servidor não está configurado." };
  const r = await client.logout();
  revalidatePath("/definicoes");
  return r.ok ? { state: "waiting", message: "Número desligado." } : { state: "error", message: r.message };
}
