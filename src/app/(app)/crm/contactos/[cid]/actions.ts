"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { send } from "@/lib/messaging";
import { checkPhone } from "@/lib/phone";

/** Corrige o telemóvel do contacto e reenvia as mensagens de WhatsApp que tinham falhado */
export async function fixPhoneAndResend(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("contact_id") ?? "");
  const back = `/crm/contactos/${id}`;
  const pc = checkPhone(String(fd.get("phone") ?? ""));
  if (!pc.ok) return redirect(`${back}?envio=${encodeURIComponent(pc.hint)}`);
  const supabase = await createClient();
  const phone = pc.formatted.replace(/\s/g, "").replace("+", "");
  const { error: e1 } = await supabase.from("contacts").update({ phone: pc.formatted }).eq("id", id).eq("org_id", ctx.org.id);
  if (e1) return redirect(`${back}?envio=${encodeURIComponent(e1.message)}`);
  const { data: rows } = await supabase.from("outbox").select("id, body").eq("org_id", ctx.org.id).eq("contact_id", id).eq("channel", "whatsapp")
    .in("status", ["pending", "failed"]).not("error", "is", null).not("body", "is", null).order("created_at").limit(5);
  let ok = 0, fail = "";
  for (const r of rows ?? []) {
    const res = await send({ channel: "whatsapp", to: phone, text: r.body ?? "" });
    if (res.ok) { ok++; await supabase.from("outbox").update({ status: "sent", sent_at: new Date().toISOString(), error: null, to_address: phone }).eq("id", r.id); }
    else { fail = res.error; await supabase.from("outbox").update({ error: res.error.slice(0, 300), to_address: phone }).eq("id", r.id); break; }
  }
  revalidatePath(back);
  redirect(`${back}?envio=${encodeURIComponent(fail ? `Não consegui enviar: ${fail}` : ok ? `Número guardado e ${ok} mensagem(ns) reenviada(s).` : "Número guardado. Não havia mensagens por reenviar.")}`);
}
