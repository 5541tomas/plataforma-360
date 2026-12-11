import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireModule, canWrite } from "@/lib/context";
import { PageHeader, Empty } from "@/components/ui";
import { googleAccess, googleConfigured, listGoogleEvents, type GoogleEvent } from "@/lib/google";
import { lisbonDate, lisbonToUtc } from "@/lib/booking";
import { cancelBooking, pushPodcastToGoogle } from "./actions";

export const metadata = { title: "Calendário" };
export const dynamic = "force-dynamic";

type Kind = "google" | "booking" | "podcast";
type Item = { readonly key: string; readonly kind: Kind; readonly title: string; readonly start: Date; readonly end: Date; readonly allDay: boolean; readonly href?: string; readonly bookingId?: string };
const COLOR: Record<Kind, string> = { google: "bg-[#EAF1FB] text-[#1A4E9A]", booking: "bg-accent-soft text-accent-ink", podcast: "bg-[#F3E8FF] text-[#6B21A8]" };
const LABEL: Record<Kind, string> = { google: "Google Calendar", booking: "Reunião 1:1", podcast: "Podcast" };
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const hhmm = (d: Date) => new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", hour: "2-digit", minute: "2-digit" }).format(d);
const addDays = (date: string, n: number) => { const [y, m, d] = date.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10); };

export default async function CalendarioPage({ searchParams }: { searchParams: Promise<{ m?: string; aviso?: string }> }) {
  const ctx = await requireModule("crm");
  const write = canWrite(ctx, "crm");
  const sp = await searchParams;
  const today = lisbonDate(new Date());
  const month = /^\d{4}-\d{2}$/.test(sp.m ?? "") ? sp.m! : today.slice(0, 7);
  const first = `${month}-01`;
  const [y, mo] = month.split("-").map(Number);
  const daysIn = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  const lead = (new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 6) % 7; // segunda = 0
  const gridStart = addDays(first, -lead);
  const cells = Math.ceil((lead + daysIn) / 7) * 7;
  const gridEnd = addDays(gridStart, cells);
  const from = lisbonToUtc(gridStart, "00:00"), to = lisbonToUtc(gridEnd, "00:00");
  const prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
  const next = mo === 12 ? `${y + 1}-01` : `${y}-${String(mo + 1).padStart(2, "0")}`;

  const supabase = await createClient();
  const [{ data: bookings }, { data: guests }, { data: allGuests }] = await Promise.all([
    supabase.from("bookings").select("id, name, starts_at, ends_at, google_event_id, contact_id").eq("org_id", ctx.org.id).eq("status", "confirmed").gte("starts_at", from.toISOString()).lt("starts_at", to.toISOString()),
    supabase.from("podcast_guests").select("id, name, recording_at, google_event_id, contact_id").eq("org_id", ctx.org.id).eq("status", "active").gte("recording_at", from.toISOString()).lt("recording_at", to.toISOString()),
    supabase.from("podcast_guests").select("id, google_event_id, recording_at").eq("org_id", ctx.org.id).eq("status", "active").gt("recording_at", new Date().toISOString()),
  ]);
  const missing = (allGuests ?? []).filter((g) => !g.google_event_id).length;

  // Google (ao vivo). Sem ligação ou com erro, o calendário mostra o resto e explica porquê.
  let google: GoogleEvent[] = [], googleNote: string | null = null;
  if (!googleConfigured()) googleNote = "O Google ainda não está configurado no servidor.";
  else {
    try {
      const token = await googleAccess(supabase, ctx.org.id, ctx.userId);
      if (!token) googleNote = "Liga a conta Google nas Definições para veres aqui os eventos do teu calendário.";
      else google = await listGoogleEvents(token, from, to);
    } catch (e) { googleNote = e instanceof Error ? e.message : "Não consegui ler o Google Calendar."; }
  }
  const ours = new Set([...(bookings ?? []).map((b) => b.google_event_id), ...(guests ?? []).map((g) => g.google_event_id)].filter((x): x is string => !!x));

  const items: Item[] = [
    ...google.filter((e) => !ours.has(e.id)).map((e): Item => ({ key: `g${e.id}`, kind: "google", title: e.title, start: new Date(e.start), end: new Date(e.end), allDay: e.allDay })),
    ...(bookings ?? []).map((b): Item => ({ key: `b${b.id}`, kind: "booking", title: b.name, start: new Date(b.starts_at), end: new Date(b.ends_at), allDay: false, href: b.contact_id ? `/crm/contactos/${b.contact_id}` : "/crm/agenda", bookingId: b.id })),
    ...(guests ?? []).map((g): Item => ({ key: `p${g.id}`, kind: "podcast", title: g.name, start: new Date(g.recording_at), end: new Date(new Date(g.recording_at).getTime() + 3600000), allDay: false, href: "/crm/podcast" })),
  ].sort((a, b) => a.start.getTime() - b.start.getTime());

  // Eventos por dia (os de dia inteiro ocupam todos os dias que cobrem)
  const byDay = new Map<string, Item[]>();
  for (const it of items) {
    const d0 = it.allDay ? it.start.toISOString().slice(0, 10) : lisbonDate(it.start);
    const d1 = it.allDay ? addDays(it.end.toISOString().slice(0, 10), -1) : d0;
    for (let d = d0; d <= (d1 < d0 ? d0 : d1); d = addDays(d, 1)) byDay.set(d, [...(byDay.get(d) ?? []), it]);
  }
  const days = Array.from({ length: cells }, (_, i) => addDays(gridStart, i));
  const chip = (it: Item) => {
    const inner = <><span className="tabular-nums">{it.allDay ? "dia todo" : hhmm(it.start)}</span> {it.title}</>;
    const cls = `block truncate rounded-md px-1.5 py-0.5 text-[11px] leading-snug ${COLOR[it.kind]}`;
    return it.href ? <Link key={it.key} href={it.href} className={cls}>{inner}</Link> : <span key={it.key} className={cls}>{inner}</span>;
  };
  const inMonth = items.filter((it) => lisbonDate(it.start).startsWith(month) || it.allDay);
  const listDays = [...byDay.keys()].filter((d) => d.startsWith(month)).sort();

  return (
    <>
      <PageHeader title="Calendário" />
      <p className="-mt-2 max-w-[760px] text-sm text-muted">Tudo no mesmo sítio: o teu Google Calendar, as reuniões 1:1 e as gravações do podcast.</p>
      {sp.aviso && <p className="rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-ink">{sp.aviso}</p>}
      {googleNote && <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn">{googleNote}</p>}
      {write && missing > 0 && !googleNote && (
        <form action={pushPodcastToGoogle} className="card flex flex-wrap items-center justify-between gap-3 !py-4">
          <span className="text-sm">{missing} gravação{missing > 1 ? "ões" : ""} do podcast ainda não {missing > 1 ? "estão" : "está"} no Google Calendar.</span>
          <button className="btn !min-h-10">Enviar para o Google</button>
        </form>
      )}

      <section className="card flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link href={`/crm/calendario?m=${prev}`} className="btn-ghost !min-h-9" aria-label="Mês anterior">‹</Link>
            <h2 className="h2 min-w-[150px] text-center capitalize">{MONTHS[mo - 1]} {y}</h2>
            <Link href={`/crm/calendario?m=${next}`} className="btn-ghost !min-h-9" aria-label="Mês seguinte">›</Link>
            {month !== today.slice(0, 7) && <Link href="/crm/calendario" className="text-sm font-medium text-accent-ink">Hoje</Link>}
          </div>
          <div className="flex flex-wrap gap-1.5">{(Object.keys(COLOR) as Kind[]).map((k) => <span key={k} className={`chip ${COLOR[k]}`}>{LABEL[k]}</span>)}</div>
        </div>
        <div className="hidden grid-cols-7 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid">
          {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((d) => <div key={d} className="bg-soft px-2 py-1.5 text-center text-xs font-medium text-muted">{d}</div>)}
          {days.map((d) => {
            const list = byDay.get(d) ?? [], out = !d.startsWith(month);
            return (
              <div key={d} className={`flex min-h-[104px] flex-col gap-1 bg-card p-1.5 ${out ? "opacity-45" : ""}`}>
                <span className={`self-end text-xs ${d === today ? "flex h-5 w-5 items-center justify-center rounded-full bg-accent font-semibold text-white" : "text-muted"}`}>{Number(d.slice(8))}</span>
                {list.slice(0, 3).map(chip)}
                {list.length > 3 && <span className="text-[11px] text-muted">+{list.length - 3} mais</span>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="card flex flex-col">
        <h2 className="h2 mb-2">Este mês em lista</h2>
        {inMonth.length ? listDays.map((d) => (
          <div key={d} className="flex flex-wrap gap-3 border-b border-[#F0F0F2] py-3 last:border-0">
            <div className="w-[120px] shrink-0 text-sm font-semibold first-letter:uppercase">{new Intl.DateTimeFormat("pt-PT", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00Z`))}{d === today && <span className="ml-1.5 text-xs font-medium text-accent-ink">hoje</span>}</div>
            <div className="flex min-w-[200px] flex-1 flex-col gap-1.5">{(byDay.get(d) ?? []).map((it) => (
              <div key={it.key} className="flex items-center gap-2 text-sm">
                <span className={`chip ${COLOR[it.kind]}`}>{LABEL[it.kind]}</span>
                <span className="tabular-nums text-muted">{it.allDay ? "dia todo" : `${hhmm(it.start)}–${hhmm(it.end)}`}</span>
                {it.href ? <Link href={it.href} className="font-medium hover:text-accent-ink">{it.title}</Link> : <span className="font-medium">{it.title}</span>}
                {write && it.bookingId && it.start.getTime() > Date.now() && (
                  <details className="ml-auto text-xs">
                    <summary className="cursor-pointer list-none text-muted hover:text-warn">Cancelar</summary>
                    <form action={cancelBooking} className="mt-1 flex items-center gap-2 rounded-lg border border-line bg-card px-2 py-1.5">
                      <input type="hidden" name="id" value={it.bookingId} />
                      <span>Cancelar a sessão com {it.title}?</span>
                      <button className="font-semibold text-warn">Sim, cancelar</button>
                    </form>
                  </details>
                )}
              </div>
            ))}</div>
          </div>
        )) : <Empty>Sem eventos neste mês.</Empty>}
      </section>
    </>
  );
}
