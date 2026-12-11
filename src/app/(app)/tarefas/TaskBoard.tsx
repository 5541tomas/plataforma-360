"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { addTask, editTask, removeTask, setTaskDone } from "./actions";

export type BoardTask = {
  id: string; title: string; done: boolean; due_date: string | null; module: string; priority: number; notes: string | null; repeat: string | null;
  deal: { id: string; title: string } | null; kr: string | null; mine: boolean;
};

const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmt = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("pt-PT", { day: "numeric", month: "short", timeZone: "UTC" });
type Filter = "abertas" | "hoje" | "semana" | "alta" | "crm" | "objetivos" | "feitas";
const FILTERS: { k: Filter; label: string }[] = [
  { k: "abertas", label: "Abertas" }, { k: "hoje", label: "Hoje" }, { k: "semana", label: "7 dias" },
  { k: "alta", label: "Prioritárias" }, { k: "crm", label: "CRM" }, { k: "objetivos", label: "Objetivos" }, { k: "feitas", label: "Concluídas" },
];

export function TaskBoard({ initial, today }: { initial: BoardTask[]; today: string }) {
  const [tasks, setTasks] = useState(initial);
  useEffect(() => setTasks(initial), [initial]);
  const [filter, setFilter] = useState<Filter>("abertas");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [, start] = useTransition();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState<string | null>(today);
  const [prio, setPrio] = useState(0);
  const [rep, setRep] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const patch = (id: string, p: Partial<BoardTask>) => setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t)));
  const fail = (m: string, rollback: () => void) => { rollback(); setErr(m); setTimeout(() => setErr(""), 5000); };

  const toggle = (t: BoardTask) => {
    patch(t.id, { done: !t.done });
    start(async () => { const r = await setTaskDone(t.id, !t.done); if (!r.ok) fail("Não consegui guardar: " + r.error, () => patch(t.id, { done: t.done })); });
  };
  const save = (t: BoardTask, p: { title?: string; due_date?: string | null; priority?: number; notes?: string | null; repeat?: string | null }) => {
    const before = { title: t.title, due_date: t.due_date, priority: t.priority, notes: t.notes, repeat: t.repeat };
    patch(t.id, p);
    start(async () => { const r = await editTask(t.id, p); if (!r.ok) fail(r.error, () => patch(t.id, before)); });
  };
  const del = (t: BoardTask) => {
    if (!window.confirm(`Apagar «${t.title}»?`)) return;
    const prev = tasks;
    setTasks((ts) => ts.filter((x) => x.id !== t.id));
    start(async () => { const r = await removeTask(t.id); if (!r.ok) fail(r.error, () => setTasks(prev)); });
  };
  const create = () => {
    const tt = title.trim(); if (!tt) return;
    const tmp = "tmp-" + Date.now();
    setTasks((ts) => [{ id: tmp, title: tt, done: false, due_date: due, module: "goals", priority: prio, notes: null, repeat: rep || null, deal: null, kr: null, mine: true }, ...ts]);
    setTitle(""); setPrio(0); setRep("");
    start(async () => {
      const r = await addTask({ title: tt, due_date: due, priority: prio, repeat: rep || null });
      if (!r.ok) fail(r.error, () => setTasks((ts) => ts.filter((x) => x.id !== tmp)));
      else setTasks((ts) => ts.map((x) => (x.id === tmp ? { ...x, id: r.id } : x)));
    });
  };

  const week = addDays(today, 7);
  const counts = useMemo(() => ({
    late: tasks.filter((t) => !t.done && t.due_date && t.due_date < today).length,
    today: tasks.filter((t) => !t.done && t.due_date === today).length,
    open: tasks.filter((t) => !t.done).length,
    done: tasks.filter((t) => t.done && t.due_date !== undefined).length,
  }), [tasks, today]);

  const shown = tasks.filter((t) => {
    if (q && !t.title.toLowerCase().includes(q.toLowerCase())) return false;
    switch (filter) {
      case "abertas": return !t.done;
      case "hoje": return !t.done && !!t.due_date && t.due_date <= today;
      case "semana": return !t.done && !!t.due_date && t.due_date <= week;
      case "alta": return !t.done && t.priority === 1;
      case "crm": return !t.done && t.module === "crm";
      case "objetivos": return !t.done && t.module === "goals";
      case "feitas": return t.done;
    }
  });

  const groups: { label: string; tone?: string; items: BoardTask[] }[] = [];
  if (filter === "feitas") groups.push({ label: "Concluídas (últimos 14 dias)", items: shown });
  else {
    const by = (f: (t: BoardTask) => boolean) => shown.filter(f).sort((a, b) => b.priority - a.priority || (a.due_date ?? "9").localeCompare(b.due_date ?? "9"));
    groups.push({ label: "Em atraso", tone: "text-warn", items: by((t) => !!t.due_date && t.due_date < today) });
    groups.push({ label: "Hoje", items: by((t) => t.due_date === today) });
    groups.push({ label: "Amanhã", items: by((t) => t.due_date === addDays(today, 1)) });
    groups.push({ label: "Próximos 7 dias", items: by((t) => !!t.due_date && t.due_date > addDays(today, 1) && t.due_date <= week) });
    groups.push({ label: "Mais tarde", items: by((t) => !!t.due_date && t.due_date > week) });
    groups.push({ label: "Sem data", items: by((t) => !t.due_date) });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3">
        {[["Em atraso", counts.late, counts.late ? "text-warn" : ""], ["Para hoje", counts.today, ""], ["Abertas", counts.open, ""]].map(([l, n, c]) => (
          <div key={String(l)} className="card !p-4"><div className="text-xs font-medium text-muted">{l}</div><div className={`tnum text-[28px] font-bold tracking-[-0.5px] ${c}`}>{n}</div></div>
        ))}
      </div>

      <form onSubmit={(e) => { e.preventDefault(); create(); }} className="card flex flex-col gap-3 !p-4">
        <div className="flex gap-2">
          <input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Nova tarefa" placeholder="Nova tarefa… (Enter para adicionar)" className="input min-w-0 flex-1" />
          <button className="btn whitespace-nowrap" disabled={!title.trim()}>Adicionar</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
          {([["Hoje", today], ["Amanhã", addDays(today, 1)], ["Próx. semana", addDays(today, 7)], ["Sem data", null]] as [string, string | null][]).map(([l, v]) => (
            <button type="button" key={l} onClick={() => setDue(v)} className={`rounded-full border px-3 py-1.5 ${due === v ? "border-accent bg-accent/10 text-accent-ink" : "border-line text-ink-2 hover:border-[#C7C7CC]"}`}>{l}</button>
          ))}
          <input type="date" aria-label="Data" value={due ?? ""} onChange={(e) => setDue(e.target.value || null)} className="rounded-full border border-line px-3 py-1 text-[13px]" />
          <select value={rep} onChange={(e) => setRep(e.target.value)} aria-label="Repetir" className="rounded-full border border-line px-3 py-1.5 text-[13px]"><option value="">Não repete</option><option value="daily">Todos os dias</option><option value="weekly">Todas as semanas</option><option value="monthly">Todos os meses</option></select>
          <button type="button" onClick={() => setPrio(prio ? 0 : 1)} aria-pressed={prio === 1} className={`ml-auto rounded-full border px-3 py-1.5 ${prio ? "border-warn bg-warn/10 text-warn" : "border-line text-ink-2"}`}>★ Prioritária</button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button key={f.k} onClick={() => setFilter(f.k)} aria-pressed={filter === f.k} className={`rounded-full px-3.5 py-2 text-[13px] font-medium ${filter === f.k ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[0_0_0_1px_#E5E5EA] hover:shadow-[0_0_0_1px_#C7C7CC]"}`}>{f.label}</button>
          ))}
        </div>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar" aria-label="Pesquisar tarefas" className="input ml-auto w-full !py-2 sm:w-[200px]" />
      </div>

      {err && <div role="alert" className="rounded-xl bg-warn/10 px-4 py-3 text-sm text-warn">{err}</div>}

      {groups.every((g) => g.items.length === 0) ? (
        <div className="card text-center text-sm text-muted !py-10">{filter === "feitas" ? "Ainda nada concluído nos últimos 14 dias." : "Sem tarefas aqui. Aproveita para avançar na meta."}</div>
      ) : groups.filter((g) => g.items.length).map((g) => (
        <section key={g.label} className="flex flex-col gap-1.5">
          <h2 className={`px-1 text-[12px] font-semibold uppercase tracking-[1.2px] ${g.tone ?? "text-muted"}`}>{g.label} <span className="font-normal">· {g.items.length}</span></h2>
          <ul className="card !p-0 overflow-hidden">
            {g.items.map((t) => {
              const late = !t.done && t.due_date && t.due_date < today;
              return (
                <li key={t.id} className="border-b border-[#F0F0F2] last:border-0">
                  <div className="flex items-start gap-3 px-4 py-3">
                    <button onClick={() => toggle(t)} aria-label={t.done ? `Reabrir: ${t.title}` : `Concluir: ${t.title}`} aria-pressed={t.done}
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm text-white transition active:scale-90 ${t.done ? "bg-accent" : "border-[1.5px] border-[#C7C7CC] bg-white hover:border-accent"}`}>{t.done ? "✓" : ""}</button>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      {editing === t.id ? (
                        <input autoFocus defaultValue={t.title} aria-label="Título" className="input !py-1.5"
                          onBlur={(e) => { const v = e.target.value.trim(); setEditing(null); if (v && v !== t.title) save(t, { title: v }); }}
                          onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); if (e.key === "Escape") setEditing(null); }} />
                      ) : (
                        <button onClick={() => setEditing(t.id)} className={`text-left text-[15px] ${t.done ? "text-muted line-through" : "font-medium"}`}>{t.priority === 1 && <span className="mr-1 text-warn">★</span>}{t.title}</button>
                      )}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        {t.due_date && <span className={late ? "font-medium text-warn" : ""}>{late ? "Atrasada · " : ""}{fmt(t.due_date)}</span>}
                        {t.deal && <Link href={`/crm/${t.deal.id}`} className="text-accent-ink hover:underline">{t.deal.title}</Link>}
                        {t.kr && <span>↳ {t.kr}</span>}
                        {!t.mine && <span>de outra pessoa</span>}
                        {t.repeat && <span>↻ {t.repeat === "daily" ? "diária" : t.repeat === "weekly" ? "semanal" : "mensal"}</span>}
                        {t.notes && <span>📝 nota</span>}
                      </div>
                    </div>
                    <button onClick={() => setOpen(open === t.id ? null : t.id)} aria-expanded={open === t.id} aria-label="Mais opções" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted hover:bg-soft">⋯</button>
                  </div>
                  {open === t.id && (
                    <div className="flex flex-wrap items-center gap-1.5 bg-[#FAFAFB] px-4 py-3 text-[13px]">
                      {!t.done && <>
                        <button onClick={() => save(t, { due_date: today })} className="rounded-full border border-line bg-white px-3 py-1.5">Hoje</button>
                        <button onClick={() => save(t, { due_date: addDays(today, 1) })} className="rounded-full border border-line bg-white px-3 py-1.5">Amanhã</button>
                        <button onClick={() => save(t, { due_date: addDays(today, 7) })} className="rounded-full border border-line bg-white px-3 py-1.5">+1 semana</button>
                        <input type="date" aria-label="Data" value={t.due_date ?? ""} onChange={(e) => save(t, { due_date: e.target.value || null })} className="rounded-full border border-line bg-white px-3 py-1" />
                        <select value={t.repeat ?? ""} onChange={(e) => save(t, { repeat: e.target.value || null })} aria-label="Repetir" className="rounded-full border border-line bg-white px-3 py-1.5"><option value="">Não repete</option><option value="daily">Todos os dias</option><option value="weekly">Todas as semanas</option><option value="monthly">Todos os meses</option></select>
                        <button onClick={() => save(t, { priority: t.priority ? 0 : 1 })} className="rounded-full border border-line bg-white px-3 py-1.5">{t.priority ? "★ Tirar prioridade" : "☆ Prioritária"}</button>
                      </>}
                      <button onClick={() => del(t)} className="ml-auto rounded-full px-3 py-1.5 text-warn hover:bg-warn/10">Apagar</button>
                      <textarea defaultValue={t.notes ?? ""} placeholder="Notas…" aria-label="Notas" rows={2} className="input mt-1 w-full"
                        onBlur={(e) => { const v = e.target.value.trim(); if (v !== (t.notes ?? "")) save(t, { notes: v || null }); }} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
