import { rpcArgs, type FnName, type RpcArgs } from "@/lib/supabase/rpc";
/**
 * Acesso à base de dados das mensagens automáticas (funções wa_* e public_magnet_wa*, migração 0050).
 * Cada mensagem é reclamada uma única vez na base de dados antes de sair, por isso não há envios duplicados
 * mesmo que duas execuções se cruzem. As respostas são validadas aqui e saem tipadas.
 */
import { anonClient } from "@/lib/supabase/anon";
import type { Json } from "@/lib/json";

export type ClaimedMessage = { readonly id: string; readonly to: string; readonly body: string };
export type ClaimedPodcast = { readonly id: string; readonly step: string; readonly to: string; readonly name: string; readonly recordingAt: string; readonly contactId: string | null };
export type ClaimedBooking = {
  readonly id: string; readonly kind: "confirmation" | "reminder"; readonly name: string; readonly phone: string;
  readonly startsAt: string; readonly meetUrl: string | null; readonly contactId: string | null; readonly dealId: string | null;
};

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);

function toMessage(v: unknown): ClaimedMessage | null {
  if (!isRecord(v)) return null;
  const id = text(v.id), to = text(v.to), body = text(v.body);
  return id && to && body ? { id, to, body } : null;
}

function toBooking(v: unknown): ClaimedBooking | null {
  if (!isRecord(v)) return null;
  const id = text(v.id), name = text(v.name), phone = text(v.phone), startsAt = text(v.starts_at);
  const kind = v.kind === "confirmation" || v.kind === "reminder" ? v.kind : null;
  if (!id || !phone || !startsAt || !kind) return null;
  return { id, kind, name: name ?? "", phone, startsAt, meetUrl: text(v.meet_url), contactId: text(v.contact_id), dealId: text(v.deal_id) };
}

function toPodcast(v: unknown): ClaimedPodcast | null {
  if (!isRecord(v)) return null;
  const id = text(v.id), step = text(v.step), to = text(v.to), name = text(v.name), recordingAt = text(v.recording_at);
  return id && step && to && name && recordingAt ? { id, step, to, name, recordingAt, contactId: text(v.contact_id) } : null;
}

const list = <T>(v: unknown, parse: (x: unknown) => T | null): T[] =>
  Array.isArray(v) ? v.map(parse).filter((x): x is T => x !== null) : [];

async function rpc<F extends FnName>(fn: F, args: RpcArgs<F>): Promise<unknown> {
  const { data, error } = await anonClient().rpc(fn, rpcArgs(fn, args));
  if (error) throw new Error(error.message);
  const value: unknown = data;
  return value;
}

export const messagingRepo = {
  /** Evento do webhook do OpenWA (mensagem recebida/enviada, estado de entrega) */
  async inbound(secret: string, event: string, data: Json): Promise<unknown> {
    return rpc("wa_inbound", { p_secret: secret, p_event: event, p_data: data });
  },

  /** A mensagem do guia que o pedido deixou na fila (só nas 3 horas a seguir ao pedido) */
  async claimMagnetWhatsApp(responseId: string): Promise<ClaimedMessage | null> {
    return toMessage(await rpc("public_magnet_wa", { p_rid: responseId }));
  },
  async magnetWhatsAppResult(responseId: string, outboxId: string, error: string | null): Promise<void> {
    await rpc("public_magnet_wa_result", { p_rid: responseId, p_outbox: outboxId, p_error: error });
  },
  /** Pedidos cujo guia já pode sair (passaram 5 minutos): cada um sai uma única vez */
  async claimDueGuides(secret: string, limit: number): Promise<string[]> {
    const d = await rpc("wa_guides_due", { p_secret: secret, p_limit: limit });
    return list(d, text);
  },
  /** O email do guia de um pedido (a mensagem pendente na fila) */
  async claimGuideMail(responseId: string): Promise<unknown> {
    return rpc("public_magnet_guide_mail", { p_rid: responseId });
  },
  /** Mensagens do podcast que já podem sair (cada uma é reclamada uma única vez) */
  async claimPodcast(secret: string, limit: number): Promise<ClaimedPodcast[]> {
    return list(await rpc("podcast_claim_due", { p_secret: secret, p_limit: limit }), toPodcast);
  },
  async podcastResult(secret: string, id: string, error: string | null): Promise<void> {
    await rpc("podcast_result", { p_secret: secret, p_id: id, p_error: error });
  },
  async claimBookings(secret: string, bookingId: string | null): Promise<{ orgName: string; items: ClaimedBooking[] }> {
    const d = await rpc("wa_bookings_claim", { p_secret: secret, p_booking: bookingId });
    return isRecord(d) ? { orgName: text(d.org_name) ?? "", items: list(d.items, toBooking) } : { orgName: "", items: [] };
  },
  async claimDueSequenceMessages(secret: string, limit: number): Promise<ClaimedMessage[]> {
    return list(await rpc("wa_outbox_claim", { p_secret: secret, p_limit: limit }), toMessage);
  },
  async outboxResult(secret: string, outboxId: string, error: string | null): Promise<void> {
    await rpc("wa_outbox_result", { p_secret: secret, p_outbox: outboxId, p_error: error });
  },
  async log(secret: string, e: { contactId: string | null; dealId: string | null; to: string; body: string; summary: string; error: string | null }): Promise<void> {
    await rpc("wa_log", { p_secret: secret, p_contact: e.contactId, p_deal: e.dealId, p_to: e.to, p_body: e.body, p_summary: e.summary, p_error: e.error });
  },
};
