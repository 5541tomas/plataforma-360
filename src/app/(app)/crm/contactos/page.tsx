import { orgTags } from "@/lib/tags";
import { tagColor } from "@/components/ContactTags";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireModule, canWrite } from "@/lib/context";
import { Disclosure, Empty, PageHeader } from "@/components/ui";
import { waLink } from "@/lib/whatsapp";
import { WaIcon } from "@/components/WhatsAppMenu";
import { createContact } from "../actions";
import { bulkTags, deleteView, saveView } from "../tag-actions";
import { SelectAll } from "@/components/SelectAll";

export default async function ContactosPage({ searchParams }: { searchParams: Promise<{ q?: string; tag?: string; sem?: string }> }) {
  const ctx = await requireModule("crm");
  const write = canWrite(ctx, "crm");
  const { q, tag, sem } = await searchParams;
  const semDays = Math.max(0, Math.min(365, Number(sem) || 0));
  const supabase = await createClient();
  let query = supabase.from("contacts").select("id, name, email, phone, role, source, tags, companies(name)").eq("org_id", ctx.org.id).order("name").limit(500);
  if (tag) query = query.contains("tags", [tag]);
  if (q) query = query.or(`name.ilike.%${q.replace(/[%,()]/g, "")}%,email.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const [{ data: contacts0 }, { data: deals }, allTags, { data: views }, { data: acts }] = await Promise.all([
    query,
    supabase.from("deals").select("contact_id, status").eq("org_id", ctx.org.id),
    orgTags(supabase, ctx.org.id),
    supabase.from("saved_views").select("id, name, query").eq("org_id", ctx.org.id).order("created_at"),
    semDays ? supabase.from("activities").select("contact_id, occurred_at").eq("org_id", ctx.org.id).not("contact_id", "is", null).order("occurred_at", { ascending: false }).limit(5000) : Promise.resolve({ data: [] as { contact_id: string | null; occurred_at: string }[] }),
  ]);
  // «Sem contacto há N dias»: a última atividade (que não seja automática) é mais antiga que N dias, ou não há nenhuma
  const lastAct = new Map<string, string>();
  (acts ?? []).forEach((a) => { if (a.contact_id && !lastAct.has(a.contact_id)) lastAct.set(a.contact_id, a.occurred_at); });
  const cutoff = Date.now() - semDays * 864e5;
  const contacts = semDays ? (contacts0 ?? []).filter((c) => { const l = lastAct.get(c.id); return !l || new Date(l).getTime() < cutoff; }) : contacts0;
  const curQuery = new URLSearchParams({ ...(q ? { q } : {}), ...(tag ? { tag } : {}), ...(semDays ? { sem: String(semDays) } : {}) }).toString();
  const openBy = new Map<string, number>();
  (deals ?? []).forEach((d) => { if (d.contact_id && d.status === "open") openBy.set(d.contact_id, (openBy.get(d.contact_id) ?? 0) + 1); });

  return (
    <>
      <PageHeader title="Contactos">
        <form className="flex gap-2"><label className="sr-only" htmlFor="cq">Pesquisar</label>
          <input id="cq" name="q" defaultValue={q} placeholder="Pesquisar nome ou email…" className="input min-w-[240px]" /><button className="btn-ghost">Pesquisar</button></form>
        {write && <Link href="/crm/contactos/importar" className="btn-ghost">Importar CSV</Link>}
        {write && (
          <Disclosure label="+ Contacto" primary>
            <form action={createContact} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1.5"><span className="label">Nome</span><input name="name" className="input" required /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5"><span className="label">Email</span><input name="email" type="email" className="input" /></label>
                <label className="flex flex-col gap-1.5"><span className="label">Telemóvel</span><input name="phone" type="tel" className="input" /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1.5"><span className="label">Empresa</span><input name="company" className="input" /></label>
                <label className="flex flex-col gap-1.5"><span className="label">Cargo</span><input name="role" className="input" /></label>
              </div>
              <label className="flex flex-col gap-1.5"><span className="label">Origem</span><input name="source" list="src" className="input" />
                <datalist id="src"><option value="Referência" /><option value="LinkedIn" /><option value="Site" /><option value="Instagram" /><option value="Evento" /></datalist></label>
              <button className="btn">Criar contacto</button>
            </form>
          </Disclosure>
        )}
      </PageHeader>
      {allTags.length > 0 && (
        <nav aria-label="Filtrar por etiqueta" className="flex flex-wrap items-center gap-1.5">
          <Link href={q ? `/crm/contactos?q=${encodeURIComponent(q)}` : "/crm/contactos"} className={`rounded-full border px-3 py-1.5 text-[13px] ${!tag ? "border-accent bg-accent/10 text-accent-ink" : "border-line text-ink-2 hover:border-[#C7C7CC]"}`}>Todas</Link>
          {allTags.map((t) => (
            <Link key={t.tag} href={`/crm/contactos?tag=${encodeURIComponent(t.tag)}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={tag === t.tag ? "true" : undefined}
              className={`rounded-full border px-3 py-1.5 text-[13px] ${tag === t.tag ? "border-accent bg-accent/10 text-accent-ink" : "border-line text-ink-2 hover:border-[#C7C7CC]"}`}>{t.tag} <span className="text-muted">{t.count}</span></Link>
          ))}
        </nav>
      )}
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <span className="text-muted">Vistas:</span>
        {(views ?? []).length === 0 && <span className="text-muted">nenhuma guardada</span>}
        {(views ?? []).map((v) => (
          <span key={v.id} className="inline-flex items-center overflow-hidden rounded-full border border-line">
            <Link href={`/crm/contactos${v.query ? `?${v.query}` : ""}`} className={`px-3 py-1.5 ${v.query === curQuery ? "bg-accent/10 text-accent-ink" : "text-ink-2 hover:bg-soft"}`}>{v.name}</Link>
            {write && <form action={deleteView}><input type="hidden" name="id" value={v.id} /><button aria-label={`Apagar vista ${v.name}`} className="px-2 py-1.5 text-muted hover:text-warn">×</button></form>}
          </span>
        ))}
        <form className="flex items-center gap-1.5">{q && <input type="hidden" name="q" value={q} />}{tag && <input type="hidden" name="tag" value={tag} />}
          <label className="sr-only" htmlFor="sem">Sem contacto há (dias)</label>
          <select id="sem" name="sem" defaultValue={semDays ? String(semDays) : ""} className="rounded-full border border-line px-3 py-1.5 text-[13px]"><option value="">Qualquer atividade</option><option value="1">Sem contacto há 1+ dia</option><option value="3">Sem contacto há 3+ dias</option><option value="7">Sem contacto há 7+ dias</option><option value="30">Sem contacto há 30+ dias</option></select>
          <button className="btn-ghost !min-h-8 !px-3">Aplicar</button></form>
        {write && curQuery && (
          <form action={saveView} className="flex items-center gap-1.5"><input type="hidden" name="query" value={curQuery} />
            <input name="name" aria-label="Nome da vista" placeholder="Guardar filtro como…" className="input !min-h-8 !w-[170px] !py-0 !text-[13px]" required />
            <button className="btn-ghost !min-h-8 !px-3">Guardar vista</button></form>
        )}
      </div>
      {write && (contacts?.length ?? 0) > 0 && (
        <form id="bulk" action={bulkTags} className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white/70 px-3 py-2 text-[13px]">
          <input type="hidden" name="back" value={`/crm/contactos${curQuery ? `?${curQuery}` : ""}`} />
          <span className="text-muted">Com os selecionados:</span>
          <input name="tag" list="bulk-tags" placeholder="etiqueta" aria-label="Etiqueta" className="input !min-h-8 !w-[160px] !py-0 !text-[13px]" required />
          <datalist id="bulk-tags">{allTags.map((t) => <option key={t.tag} value={t.tag} />)}</datalist>
          <button name="mode" value="add" className="btn-ghost !min-h-8 !px-3">Juntar etiqueta</button>
          <button name="mode" value="remove" className="btn-ghost !min-h-8 !px-3">Tirar etiqueta</button>
          <SelectAll />
        </form>
      )}
      {(contacts?.length ?? 0) === 0 ? <Empty action={q || tag || semDays ? { href: "/crm/contactos", label: "Limpar filtros" } : { href: "/crm/lead-magnets", label: "Ver os lead magnets" }}>{q || tag || semDays ? "Nenhum contacto com estes filtros." : "Ainda não tens contactos. Quando alguém pedir um guia ou diagnóstico, aparece aqui sozinho. Também podes adicionar o primeiro à mão."}</Empty> : (
        <div className="card !p-0 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-[#F7F7F9] text-left text-xs text-muted"><tr>{write && <th className="w-10 px-4 py-2.5"><span className="sr-only">Selecionar</span></th>}
              <th className="px-4 py-2.5 font-medium">Nome</th><th className="px-4 py-2.5 font-medium">Empresa</th><th className="px-4 py-2.5 font-medium">Email</th>
              <th className="px-4 py-2.5 font-medium">Telemóvel</th><th className="px-4 py-2.5 font-medium">Origem</th><th className="px-4 py-2.5 font-medium">Negócios abertos</th><th className="px-4 py-2.5"><span className="sr-only">WhatsApp</span></th></tr></thead>
            <tbody>
              {contacts!.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  {write && <td className="px-4 py-2.5"><input type="checkbox" name="ids" value={c.id} form="bulk" aria-label={`Selecionar ${c.name}`} className="h-4 w-4" /></td>}
                  <td className="px-4 py-2.5"><Link href={`/crm/contactos/${c.id}`} className="font-medium hover:text-accent-ink">{c.name}</Link>{c.role && <div className="text-xs text-muted">{c.role}</div>}{(c.tags ?? []).length > 0 && <div className="mt-1 flex flex-wrap gap-1">{(c.tags ?? []).map((t) => <Link key={t} href={`/crm/contactos?tag=${encodeURIComponent(t)}`} className={`chip ${tagColor(t)}`}>{t}</Link>)}</div>}</td>
                  <td className="px-4 py-2.5 text-ink-2">{c.companies?.name ?? "—"}</td>
                  <td className="px-4 py-2.5">{c.email ? <a href={`mailto:${c.email}`} className="text-accent-ink">{c.email}</a> : "—"}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">{c.phone ?? "—"}</td>
                  <td className="px-4 py-2.5 text-ink-2">{c.source ?? "—"}</td>
                  <td className="px-4 py-2.5">{openBy.get(c.id) ?? 0}</td>
                  <td className="px-4 py-2.5">{c.phone && <a href={waLink(c.phone, `Olá ${c.name.split(" ")[0]}, `)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp para ${c.name}`} className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#128C4A] hover:bg-good-soft"><WaIcon size={18} /></a>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
