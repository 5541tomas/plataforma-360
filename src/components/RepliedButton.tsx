"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { markReplied } from "@/app/(app)/crm/automacoes/actions";

/** «Respondeu»: pára o WhatsApp automático desta pessoa e cria a tarefa de lhe responderes hoje. */
export function RepliedButton({ contactId, compact }: { contactId: string; compact?: boolean }) {
  const [open, setOpen] = useState(false), [answer, setAnswer] = useState(""), [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();
  if (done) return <span role="status" className="text-sm text-[#1E6B30]">✓ Registado · tarefa «Responder» criada para hoje</span>;
  if (!open) return <button type="button" onClick={() => setOpen(true)} className={compact ? "text-xs font-semibold text-accent-ink" : "min-h-11 rounded-xl border border-line px-3 text-sm font-medium text-ink-2 hover:bg-soft"}>💬 Respondeu</button>;
  const go = () => start(async () => { const fd = new FormData(); fd.set("contact_id", contactId); fd.set("answer", answer); const r = await markReplied(fd); if (r.ok) { setDone(true); router.refresh(); } });
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input autoFocus value={answer} onChange={(e) => setAnswer(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); go(); } }} placeholder="O que respondeu? (ex.: 4 pecados, «2 — preço baixo»)" className="input min-w-[240px] flex-1" aria-label="Resposta" />
      <button type="button" disabled={pending} onClick={go} className="btn disabled:opacity-50">{pending ? "A guardar…" : "Guardar"}</button>
      <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted">Cancelar</button>
    </div>
  );
}
