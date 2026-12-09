/**
 * Webhook do OpenWA → plataforma. O OpenWA assina cada entrega com HMAC-SHA256 do corpo
 * (cabeçalho X-OpenWA-Signature: sha256=<hex>). O segredo deriva de APP_INTERNAL_SECRET,
 * por isso não há mais nenhuma chave para configurar.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Json } from "@/lib/json";

export const WEBHOOK_PATH = "/api/webhooks/whatsapp";

/** Segredo de assinatura do webhook (nunca é a chave interna em si) */
export function webhookSecret(): string | null {
  const internal = (process.env.APP_INTERNAL_SECRET ?? "").trim();
  return internal ? createHmac("sha256", internal).update("openwa-webhook").digest("hex") : null;
}

/** Endereço público do webhook (URL do site no Netlify) */
export function webhookUrl(): string | null {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? "").trim().replace(/\/+$/, "");
  return /^https:\/\//.test(base) ? `${base}${WEBHOOK_PATH}` : null;
}

export function validSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header?.startsWith("sha256=")) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(rawBody).digest("hex"), "utf8");
  const given = Buffer.from(header.slice(7), "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export type WebhookEnvelope = { readonly event: string; readonly data: Json };

export function parseEnvelope(rawBody: string): WebhookEnvelope | null {
  let v: unknown;
  try { v = JSON.parse(rawBody); } catch { return null; }
  if (typeof v !== "object" || v === null || Array.isArray(v)) return null;
  const event = "event" in v && typeof v.event === "string" ? v.event : null;
  const data = "data" in v && typeof v.data === "object" && v.data !== null ? (v.data as Json) : null;
  return event && data ? { event, data } : null;
}
