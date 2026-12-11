"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";
import { googleAccess, saveGuestEvent } from "@/lib/google";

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
