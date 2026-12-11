"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { parseLocal, planMessages } from "@/lib/podcast";

const back = (msg?: string): never => redirect(`/crm/podcast${msg ? `?erro=${encodeURIComponent(msg)}` : ""}`);
const digits = (v: FormDataEntryValue | null): string => String(v ?? "").replace(/\D/g, "");

/** Insere um convidado: cria (ou reaproveita) o contacto e agenda as mensagens a partir da data da gravação */
export async function addGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const name = String(formData.get("name") ?? "").trim();
  const phone = digits(formData.get("phone"));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const rec = parseLocal(String(formData.get("recording") ?? ""));
  if (name.length < 2) return back("Escreve o nome do convidado.");
  if (phone.length < 9) return back("Escreve o telemóvel (WhatsApp) do convidado.");
  if (!rec) return back("Escolhe o dia e a hora da gravação.");
  if (rec.getTime() < Date.now()) return back("A gravação tem de ser no futuro.");
  const supabase = await createClient();

  const { data: found } = await supabase.from("contacts").select("id").eq("org_id", ctx.org.id).eq("phone", phone).limit(1).maybeSingle();
  let contactId = found?.id ?? null;
  if (!contactId) {
    const { data: c, error } = await supabase.from("contacts").insert({ org_id: ctx.org.id, name, phone, email: email || null, source: "podcast" }).select("id").single();
    if (error) return back(`Não consegui criar o contacto: ${error.message}`);
    contactId = c.id;
  }
  const { data: guest, error } = await supabase.from("podcast_guests")
    .insert({ org_id: ctx.org.id, contact_id: contactId, name, phone, email: email || null, recording_at: rec.toISOString() }).select("id").single();
  if (error) return back(`Não consegui guardar o convidado: ${error.message}`);
  const rows = planMessages(rec, new Date()).map((p) => ({ org_id: ctx.org.id, guest_id: guest.id, step: p.step, send_at: p.sendAt.toISOString() }));
  const { error: e2 } = await supabase.from("podcast_messages").insert(rows);
  if (e2) return back(`Convidado guardado, mas as mensagens não ficaram agendadas: ${e2.message}`);
  revalidatePath("/crm/podcast");
  redirect("/crm/podcast");
}

/** Muda a data da gravação: as mensagens ainda por enviar são recalculadas; as já enviadas ficam */
export async function rescheduleGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const id = String(formData.get("id") ?? "");
  const rec = parseLocal(String(formData.get("recording") ?? ""));
  if (!rec) return back("Escolhe o dia e a hora da gravação.");
  if (rec.getTime() < Date.now()) return back("A gravação tem de ser no futuro.");
  const supabase = await createClient();
  const { error } = await supabase.from("podcast_guests").update({ recording_at: rec.toISOString(), status: "active" }).eq("id", id).eq("org_id", ctx.org.id);
  if (error) return back(error.message);
  const { data: sent } = await supabase.from("podcast_messages").select("step").eq("guest_id", id).eq("status", "sent");
  const done = new Set((sent ?? []).map((m) => m.step));
  await supabase.from("podcast_messages").delete().eq("guest_id", id).neq("status", "sent");
  const rows = planMessages(rec, new Date()).filter((p) => !done.has(p.step)).map((p) => ({ org_id: ctx.org.id, guest_id: id, step: p.step, send_at: p.sendAt.toISOString() }));
  // Já enviada a confirmação? Não repete: a nova data segue no lembrete seguinte
  if (rows.length) await supabase.from("podcast_messages").insert(rows);
  revalidatePath("/crm/podcast");
}

export async function cancelGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  await supabase.from("podcast_guests").update({ status: "cancelled" }).eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id);
  await supabase.from("podcast_messages").update({ status: "skipped", error: "Convidado cancelado" }).eq("guest_id", String(formData.get("id"))).eq("status", "pending");
  revalidatePath("/crm/podcast");
}

export async function deleteGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  await supabase.from("podcast_guests").delete().eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id);
  revalidatePath("/crm/podcast");
}
