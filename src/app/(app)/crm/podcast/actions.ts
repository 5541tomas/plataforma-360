"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { parseLocal, planMessages } from "@/lib/podcast";
import { deleteGoogleEvent, googleAccess, saveGuestEvent } from "@/lib/google";

type Db = Awaited<ReturnType<typeof createClient>>;
type Ctx = Awaited<ReturnType<typeof requireModule>>;

/** Põe (ou atualiza) a gravação no Google Calendar. Devolve um aviso se não conseguir; nunca bloqueia o convidado. */
async function pushEvent(db: Db, ctx: Ctx, guestId: string, g: { name: string; phone: string; email: string | null; startsAt: Date }, eventId: string | null): Promise<string | null> {
  try {
    const token = await googleAccess(db, ctx.org.id, ctx.userId);
    if (!token) return "A gravação não ficou no Google Calendar: liga a conta Google nas Definições.";
    const id = await saveGuestEvent(token, eventId, g);
    await db.from("podcast_guests").update({ google_event_id: id }).eq("id", guestId);
    return null;
  } catch (e) { return `A gravação não ficou no Google Calendar: ${e instanceof Error ? e.message : "erro do Google"}`; }
}
async function dropEvent(db: Db, ctx: Ctx, eventId: string | null): Promise<void> {
  if (!eventId) return;
  try { const token = await googleAccess(db, ctx.org.id, ctx.userId); if (token) await deleteGoogleEvent(token, eventId); } catch { /* o evento fica; apaga-se à mão no Google */ }
}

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
  const warn = await pushEvent(supabase, ctx, guest.id, { name, phone, email: email || null, startsAt: rec }, null);
  revalidatePath("/crm/podcast"); revalidatePath("/crm/calendario");
  redirect(`/crm/podcast${warn ? `?aviso=${encodeURIComponent(warn)}` : ""}`);
}

/** Muda a data da gravação: as mensagens ainda por enviar são recalculadas; as já enviadas ficam */
export async function rescheduleGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const id = String(formData.get("id") ?? "");
  const rec = parseLocal(String(formData.get("recording") ?? ""));
  if (!rec) return back("Escolhe o dia e a hora da gravação.");
  if (rec.getTime() < Date.now()) return back("A gravação tem de ser no futuro.");
  const supabase = await createClient();
  const { data: cur } = await supabase.from("podcast_guests").select("name, phone, email, google_event_id").eq("id", id).eq("org_id", ctx.org.id).single();
  const { error } = await supabase.from("podcast_guests").update({ recording_at: rec.toISOString(), status: "active" }).eq("id", id).eq("org_id", ctx.org.id);
  if (error || !cur) return back(error?.message ?? "Convidado não encontrado.");
  const { data: sent } = await supabase.from("podcast_messages").select("step").eq("guest_id", id).eq("status", "sent");
  const done = new Set((sent ?? []).map((m) => m.step));
  await supabase.from("podcast_messages").delete().eq("guest_id", id).neq("status", "sent");
  const rows = planMessages(rec, new Date()).filter((p) => !done.has(p.step)).map((p) => ({ org_id: ctx.org.id, guest_id: id, step: p.step, send_at: p.sendAt.toISOString() }));
  // Já enviada a confirmação? Não repete: a nova data segue no lembrete seguinte
  if (rows.length) await supabase.from("podcast_messages").insert(rows);
  const warn = await pushEvent(supabase, ctx, id, { name: cur.name, phone: cur.phone, email: cur.email, startsAt: rec }, cur.google_event_id);
  revalidatePath("/crm/podcast"); revalidatePath("/crm/calendario");
  if (warn) redirect(`/crm/podcast?aviso=${encodeURIComponent(warn)}`);
}

export async function cancelGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  const { data: cur } = await supabase.from("podcast_guests").select("google_event_id").eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id).single();
  await dropEvent(supabase, ctx, cur?.google_event_id ?? null);
  await supabase.from("podcast_guests").update({ status: "cancelled", google_event_id: null }).eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id);
  await supabase.from("podcast_messages").update({ status: "skipped", error: "Convidado cancelado" }).eq("guest_id", String(formData.get("id"))).eq("status", "pending");
  revalidatePath("/crm/podcast"); revalidatePath("/crm/calendario");
}

export async function deleteGuest(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  const { data: cur } = await supabase.from("podcast_guests").select("google_event_id").eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id).single();
  await dropEvent(supabase, ctx, cur?.google_event_id ?? null);
  await supabase.from("podcast_guests").delete().eq("id", String(formData.get("id"))).eq("org_id", ctx.org.id);
  revalidatePath("/crm/podcast"); revalidatePath("/crm/calendario");
}
