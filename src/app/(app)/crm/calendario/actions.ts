"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { deleteGoogleEvent, googleAccess, saveGuestEvent } from "@/lib/google";

/** Põe no Google Calendar as gravações do podcast que ainda lá não estão */
export async function pushPodcastToGoogle(): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  let msg = "";
  try {
    const token = await googleAccess(supabase, ctx.org.id, ctx.userId);
    if (!token) redirect(`/crm/calendario?aviso=${encodeURIComponent("Liga primeiro a conta Google nas Definições.")}`);
    const { data: guests } = await supabase.from("podcast_guests").select("id, name, phone, email, recording_at")
      .eq("org_id", ctx.org.id).eq("status", "active").is("google_event_id", null).gt("recording_at", new Date().toISOString());
    let n = 0;
    for (const g of guests ?? []) {
      const id = await saveGuestEvent(token, null, { name: g.name, phone: g.phone, email: g.email, startsAt: new Date(g.recording_at) });
      await supabase.from("podcast_guests").update({ google_event_id: id }).eq("id", g.id);
      n++;
    }
    msg = n ? `${n} gravação${n > 1 ? "ões" : ""} enviada${n > 1 ? "s" : ""} para o Google Calendar.` : "Já estava tudo no Google Calendar.";
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    msg = e instanceof Error ? e.message : "Erro do Google.";
  }
  revalidatePath("/crm/calendario");
  redirect(`/crm/calendario?aviso=${encodeURIComponent(msg)}`);
}

/** Cancela uma sessão 1:1: passa a «cancelada» e sai do Google Calendar */
export async function cancelBooking(formData: FormData): Promise<void> {
  const ctx = await requireModule("crm", "write");
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const { data: b } = await supabase.from("bookings").select("google_event_id").eq("id", id).eq("org_id", ctx.org.id).single();
  const { error } = await supabase.from("bookings").update({ status: "cancelled" }).eq("id", id).eq("org_id", ctx.org.id);
  let msg = error ? `Não consegui cancelar: ${error.message}` : "Sessão cancelada.";
  if (!error && b?.google_event_id) {
    try {
      const token = await googleAccess(supabase, ctx.org.id, ctx.userId);
      if (token) { await deleteGoogleEvent(token, b.google_event_id); await supabase.from("bookings").update({ google_event_id: null }).eq("id", id); }
    } catch { msg = "Sessão cancelada. O evento no Google Calendar fica apagado na próxima sincronização."; }
  }
  revalidatePath("/crm/calendario"); revalidatePath("/crm/agenda");
  redirect(`/crm/calendario?aviso=${encodeURIComponent(msg)}`);
}
