import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireModule, canWrite } from "@/lib/context";
import { PageHeader, Empty } from "@/components/ui";
import { channelReady, podcastMessage } from "@/lib/messaging";
import { PODCAST_STEPS, STEP_LABEL, type PodcastStep } from "@/lib/podcast";
import { addGuest, cancelGuest, deleteGuest, rescheduleGuest } from "./actions";

export const metadata = { title: "Podcast" };
const when = (iso: string) => new Date(iso).toLocaleString("pt-PT", { timeZone: "Europe/Lisbon", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const local = (iso: string) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Lisbon", dateStyle: "short", timeStyle: "short" }).format(new Date(iso)).replace(" ", "T");
const ST: Record<string, string> = { pending: "bg-accent-soft text-accent-ink", sent: "bg-good-soft text-[#1E6B30]", skipped: "bg-[#F2F2F5] text-muted", failed: "bg-warn-soft text-warn" };
const STL: Record<string, string> = { pending: "agendada", sent: "enviada", skipped: "não enviada", failed: "falhou" };

export default async function PodcastPage({ searchParams }: { searchParams: Promise<{ erro?: string; aviso?: string }> }) {
  const ctx = await requireModule("crm");
  const write = canWrite(ctx, "crm");
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: guests }, { data: msgs }] = await Promise.all([
    supabase.from("podcast_guests").select("id, name, phone, email, recording_at, status, contact_id").eq("org_id", ctx.org.id).order("recording_at", { ascending: false }),
    supabase.from("podcast_messages").select("guest_id, step, send_at, status, sent_at, error").eq("org_id", ctx.org.id),
  ]);
  const by = new Map<string, NonNullable<typeof msgs>>();
  for (const m of msgs ?? []) by.set(m.guest_id, [...(by.get(m.guest_id) ?? []), m]);
  const order = (s: string) => PODCAST_STEPS.indexOf(s as PodcastStep);
  const waOk = channelReady("whatsapp");
  const sample = { name: "Maria Silva", recordingAt: new Date(Date.now() + 8 * 86400000).toISOString() };

  return (
    <>
      <PageHeader title="Podcast · Conversas para Vencer" />
      <p className="-mt-2 max-w-[760px] text-sm text-muted">Insere cada convidado com a data da gravação. As mensagens de WhatsApp saem sozinhas (antes e depois), entre as 9h e as 21h. O link da chamada continuas a enviá-lo tu, no dia.</p>
      {!waOk && <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">O WhatsApp não está ligado neste servidor, por isso nada sai. Liga-o em Definições.</p>}
      {sp.aviso && <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">{sp.aviso}</p>}
      {sp.erro && <p role="alert" className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">{sp.erro}</p>}

      {write && (
        <form action={addGuest} className="card flex flex-col gap-4">
          <h2 className="h2">Novo convidado</h2>
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
            <label className="flex flex-col gap-1.5"><span className="label">Nome</span><input name="name" required className="input" autoComplete="off" /></label>
            <label className="flex flex-col gap-1.5"><span className="label">Telemóvel (WhatsApp)</span><input name="phone" type="tel" inputMode="tel" required placeholder="912 345 678" className="input" /></label>
            <label className="flex flex-col gap-1.5"><span className="label">Email (opcional)</span><input name="email" type="email" className="input" /></label>
            <label className="flex flex-col gap-1.5"><span className="label">Gravação (hora de Lisboa)</span><input name="recording" type="datetime-local" required className="input" /></label>
          </div>
          <p className="text-xs text-muted">A confirmação sai logo (dentro do horário). Se a gravação for daqui a menos de 7 dias, as mensagens que já não cabem são saltadas.</p>
          <button className="btn self-start">Agendar mensagens</button>
        </form>
      )}

      <section className="card flex flex-col">
        <h2 className="h2 mb-2">Convidados</h2>
        {guests?.length ? guests.map((g) => {
          const list = [...(by.get(g.id) ?? [])].sort((a, b) => order(a.step) - order(b.step));
          return (
            <div key={g.id} className="flex flex-col gap-3 border-b border-[#F0F0F2] py-4 last:border-0">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-[180px] flex-1">
                  {g.contact_id ? <Link href={`/crm/contactos/${g.contact_id}`} className="font-medium hover:text-accent-ink">{g.name}</Link> : <span className="font-medium">{g.name}</span>}
                  <div className="text-xs text-muted">{g.phone}{g.email ? ` · ${g.email}` : ""}</div>
                </div>
                <div className="text-sm">Gravação: <b>{when(g.recording_at)}</b>{g.status === "cancelled" && <span className="chip ml-2 bg-[#F2F2F5] text-muted">cancelado</span>}</div>
                {write && g.status === "active" && (
                  <form action={rescheduleGuest} className="flex items-center gap-1.5">
                    <input type="hidden" name="id" value={g.id} /><input name="recording" type="datetime-local" defaultValue={local(g.recording_at)} className="input !min-h-9 !py-1 text-xs" aria-label="Nova data da gravação" />
                    <button className="btn-ghost !min-h-9 text-xs">Mudar data</button>
                  </form>
                )}
                {write && (
                  <div className="flex gap-3 text-xs">
                    {g.status === "active" && <form action={cancelGuest}><input type="hidden" name="id" value={g.id} /><button className="text-muted hover:text-warn">Cancelar</button></form>}
                    <form action={deleteGuest}><input type="hidden" name="id" value={g.id} /><button className="text-muted hover:text-warn">Apagar</button></form>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {list.map((m) => <span key={m.step} title={m.error ?? undefined} className={`chip ${ST[m.status]}`}>{STEP_LABEL[m.step as PodcastStep]} · {m.status === "sent" && m.sent_at ? when(m.sent_at) : m.status === "pending" ? when(m.send_at) : STL[m.status]}</span>)}
              </div>
            </div>
          );
        }) : <Empty>Ainda não há convidados.</Empty>}
      </section>

      <section className="card flex flex-col gap-4">
        <h2 className="h2">As mensagens</h2>
        <p className="text-xs text-muted">Pré-visualização com um convidado de exemplo.</p>
        {PODCAST_STEPS.map((s) => (
          <div key={s} className="flex flex-col gap-1.5 border-t border-[#F0F0F2] pt-3 first:border-0 first:pt-0">
            <span className="label">{STEP_LABEL[s]}</span>
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink-2">{podcastMessage(s, sample)}</p>
          </div>
        ))}
      </section>
    </>
  );
}
