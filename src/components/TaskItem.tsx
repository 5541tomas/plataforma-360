"use client";
import { useState, useTransition } from "react";
import { removeTask, setTaskDone } from "@/app/(app)/tarefas/actions";

type T = { id: string; title: string; done: boolean };
const circle = (done: boolean, size: string) => `flex ${size} items-center justify-center rounded-full text-[13px] text-white transition active:scale-90 ${done ? "bg-accent" : "border-[1.5px] border-[#C7C7CC] bg-white hover:border-accent"}`;

function useToggle(t: T) {
  const [done, setDone] = useState(t.done);
  const [, start] = useTransition();
  const toggle = () => { const next = !done; setDone(next); start(async () => { const r = await setTaskDone(t.id, next); if (!r.ok) setDone(!next); }); };
  return { done, toggle };
}

export function TaskItem({ t, meta, tag }: { t: T; meta?: string; tag?: { label: string; cls: string } }) {
  const { done, toggle } = useToggle(t);
  const [gone, setGone] = useState(false);
  const [, start] = useTransition();
  if (gone) return null;
  return (
    <li className="flex items-center gap-3 border-b border-[#F0F0F2] py-2.5 last:border-0">
      <button onClick={toggle} aria-pressed={done} aria-label={done ? `Desmarcar: ${t.title}` : `Concluir: ${t.title}`} className={circle(done, "h-7 w-7")}>{done ? "✓" : ""}</button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className={`text-sm ${done ? "text-muted line-through" : ""}`}>{t.title}</span>
        {meta && <span className="text-xs text-muted">{meta}</span>}
      </div>
      {tag && <span className={`chip ${tag.cls}`}>{tag.label}</span>}
      <button aria-label={`Apagar tarefa: ${t.title}`} onClick={() => { if (!window.confirm(`Apagar «${t.title}»?`)) return; setGone(true); start(async () => { const r = await removeTask(t.id); if (!r.ok) setGone(false); }); }}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-soft hover:text-warn">×</button>
    </li>
  );
}

/** Só o botão de concluir (para listas onde o título já aparece) */
export function TaskCheck({ t }: { t: T }) {
  const { done, toggle } = useToggle(t);
  return <button onClick={toggle} aria-pressed={done} aria-label={done ? `Desmarcar: ${t.title}` : `Concluir: ${t.title}`} className={circle(done, "h-8 w-8")}>{done ? "✓" : ""}</button>;
}
