"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { send } from "@/lib/messaging";

export type ReplyResult = { readonly ok: true } | { readonly ok: false; readonly error: string };

const validChat = (c: string) => /^[0-9a-z.:-]+@(c\.us|lid|s\.whatsapp\.net)$/i.test(c);

/** Responde numa conversa: envia pelo OpenWA e guarda logo na conversa */
export async function replyWhatsApp(chatId: string, text: string): Promise<ReplyResult> {
  const ctx = await requireModule("crm", "write");
  const body = text.trim().slice(0, 4096);
  if (!validChat(chatId)) return { ok: false, error: "Conversa inválida." };
  if (!body) return { ok: false, error: "Escreve a mensagem." };
  const supabase = await createClient();
  const { data: last } = await supabase.from("wa_messages").select("contact_id, phone").eq("org_id", ctx.org.id).eq("chat_id", chatId)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  const r = await send({ channel: "whatsapp", to: chatId, text: body });
  if (!r.ok) return { ok: false, error: r.error };
  const { error } = await supabase.from("wa_messages").upsert({
    org_id: ctx.org.id, chat_id: chatId, contact_id: last?.contact_id ?? null, phone: last?.phone ?? null, direction: "out", body,
    external_id: r.externalId, status: "sent", sent_by: ctx.userId,
  }, { onConflict: "org_id,external_id", ignoreDuplicates: true });
  if (error) return { ok: false, error: `Enviada, mas não ficou guardada: ${error.message}` };
  revalidatePath("/crm/conversas");
  return { ok: true };
}

/** Marca como lidas as mensagens recebidas de uma conversa */
export async function markChatRead(chatId: string): Promise<void> {
  const ctx = await requireModule("crm");
  if (!validChat(chatId)) return;
  const supabase = await createClient();
  await supabase.from("wa_messages").update({ read_at: new Date().toISOString() })
    .eq("org_id", ctx.org.id).eq("chat_id", chatId).eq("direction", "in").is("read_at", null);
}
