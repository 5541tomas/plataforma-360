import { anonClient } from "@/lib/supabase/anon";
import { internalSecret } from "@/lib/stripe";
import { emailConfigured, sendEmail, DEFAULT_SENDER } from "@/lib/email";
import { probBest, type Stats, type Variant } from "@/lib/variants";

type Dg = { enabled: boolean; email: string; name: string; org: string; meetings: { time: string; name: string; notes: string | null }[]; queue: number; tasks: { title: string; late: boolean }[]; tasks_total: number;
  hot: { name: string; score: number }[]; overdue: { n: number; sum: number }; week_in: number; won_month: number; proposals_open: number; proposals_viewed: { number: string; views: number }[] };
const eur = (n: number) => new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(Number(n));

/** Resumo do dia: chamado todas as manhãs pela função agendada do Netlify */
export async function POST(req: Request) {
  const secret = internalSecret();
  if (!secret || req.headers.get("x-internal-secret") !== secret) return new Response("sem permissão", { status: 401 });
  if (!emailConfigured()) return new Response("sem email configurado", { status: 200 });
  const { data, error } = await anonClient().rpc("daily_digest", { p_secret: secret });
  if (error) return new Response(error.message, { status: 500 });
  const d = data as Dg;
  if (!d?.enabled || !d.email) return new Response("desligado");
  const base = new URL(req.url).origin;
  const date = new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const L: string[] = [`Bom dia, ${d.name}! O teu dia — ${date}.`, ""];
  if (d.meetings.length) { L.push(`REUNIÕES HOJE (${d.meetings.length})`); d.meetings.forEach((m) => L.push(`• ${m.time} — ${m.name}${m.notes ? ` («${m.notes.slice(0, 80)}»)` : ""}`)); L.push(""); }
  if (d.queue) L.push(`MENSAGENS POR APROVAR: ${d.queue} → ${base}/crm/automacoes`, "");
  if (d.tasks.length) { L.push(`TAREFAS (${d.tasks_total})`); d.tasks.forEach((t) => L.push(`• ${t.late ? "[atrasada] " : ""}${t.title}`)); if (d.tasks_total > d.tasks.length) L.push(`• … e mais ${d.tasks_total - d.tasks.length}`); L.push(""); }
  const { data: stale } = await anonClient().rpc("stale_leads", { p_secret: secret });
  const staleLeads = (Array.isArray(stale) ? stale : []) as { name: string; phone: string | null; hours: number }[];
  if (staleLeads.length) { L.push(`LEADS SEM CONTACTO HÁ MAIS DE 1 DIA (${staleLeads.length})`); staleLeads.forEach((s) => L.push(`• ${s.name}${s.phone ? ` (${s.phone})` : ""} — há ${Math.floor(s.hours / 24)} dia(s)`)); L.push(`Ver o pipeline: ${base}/crm`, ""); }
  if (d.proposals_viewed.length) { L.push("PROPOSTAS ABERTAS NAS ÚLTIMAS 24H — LIGA HOJE"); d.proposals_viewed.forEach((p) => L.push(`• Proposta ${p.number} (${p.views}×)`)); L.push(""); }
  if (d.hot.length) { L.push("LEADS QUENTES"); d.hot.forEach((h) => L.push(`• ${h.name} — pontuação ${h.score}`)); L.push(""); }
  // Testes de variantes: avisa quando uma está claramente à frente ou atrás (não muda nada sozinho)
  const { data: rep } = await anonClient().rpc("variant_report", { p_secret: secret });
  const tests = (rep ?? []) as { title: string; variants: Variant[]; stats: Stats; test?: { round?: number } }[];
  const notes: string[] = [];
  for (const t of tests) {
    const active = t.variants.filter((v) => !v.paused);
    if (active.length < 2) continue;
    const st = t.stats ?? {};
    const pb = probBest(active.map((v) => v.key), st);
    const vis = (k: string) => st[k]?.v ?? 0;
    const name = (k: string) => active.find((v) => v.key === k)?.name ?? k;
    const best = Object.entries(pb).sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] >= 0.95 && active.every((v) => vis(v.key) >= 100)) notes.push(`• «${t.title}»: a variante ${name(best[0])} está claramente à frente (${Math.round(best[1] * 100)}% de probabilidade de ser a melhor). Podes declará-la vencedora.`);
    for (const v of active) if ((pb[v.key] ?? 0) < 0.02 && vis(v.key) >= 150) notes.push(`• «${t.title}»: a variante ${v.name} está claramente atrás (${vis(v.key)} visitas, ${st[v.key]?.l ?? 0} leads). Considera pausá-la.`);
  }
  if (notes.length) { L.push("TESTES DE VARIANTES"); notes.forEach((n) => L.push(n)); L.push(`Ver os testes: ${base}/crm/lead-magnets`, ""); }
  L.push("DINHEIRO");
  if (d.overdue.n) L.push(`• Em atraso: ${eur(d.overdue.sum)} (${d.overdue.n}) → ${base}/financas/cobrancas`);
  L.push(`• A receber nos próximos 7 dias: ${eur(d.week_in)}`, `• Vendido este mês: ${eur(d.won_month)}`, `• Propostas à espera de resposta: ${d.proposals_open}`, "", `Abrir o Hoje: ${base}/`);
  try {
    await sendEmail({ to: d.email, subject: `O teu dia${d.meetings.length ? ` · ${d.meetings.length} reunião(ões)` : ""}${d.queue ? ` · ${d.queue} por aprovar` : ""}`, text: L.join("\n"), outboxId: "00000000-0000-0000-0000-000000000000", base, orgName: d.org, sender: DEFAULT_SENDER, internal: true });
  } catch (e) { return new Response(e instanceof Error ? e.message : "erro", { status: 502 }); }
  return new Response("enviado");
}
