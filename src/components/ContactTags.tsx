"use client";
import { useState, useTransition } from "react";
import { addContactTags, removeContactTag } from "@/app/(app)/crm/tag-actions";

const PALETTE = ["bg-accent-soft text-accent-ink", "bg-good-soft text-good", "bg-warn-soft text-[#8F4300]", "bg-[#EFE8F8] text-[#5B3A8C]", "bg-[#E4F2F4] text-[#1F6B75]", "bg-[#F6E6EC] text-[#8A2E52]"];
export const tagColor = (t: string) => { let h = 0; for (const c of t.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };

/** Etiquetas de um contacto: ver, juntar (vírgula separa várias) e tirar */
export function ContactTags({ contactId, initial, suggestions, write }: { contactId: string; initial: string[]; suggestions: string[]; write: boolean }) {
  const [tags, setTags] = useState(initial);
  const [val, setVal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [, start] = useTransition();

  function add() {
    const v = val.trim();
    if (!v) return;
    setVal(""); setError(null);
    start(async () => {
      const r = await addContactTags(contactId, v);
      if (r.ok) setTags(r.tags); else setError(r.error);
    });
  }
  function remove(t: string) {
    const prev = tags;
    setTags(tags.filter((x) => x !== t));
    start(async () => { const r = await removeContactTag(contactId, t); if (!r.ok) { setTags(prev); setError(r.error); } });
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {tags.length === 0 && <span className="text-sm text-muted">Sem etiquetas</span>}
        {tags.map((t) => (
          <span key={t} className={`chip ${tagColor(t)} !gap-1`}>{t}
            {write && <button type="button" onClick={() => remove(t)} aria-label={`Tirar etiqueta ${t}`} className="ml-0.5 opacity-60 hover:opacity-100">×</button>}
          </span>
        ))}
      </div>
      {write && (
        <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex gap-2">
          <input value={val} onChange={(e) => setVal(e.target.value)} list={`tags-${contactId}`} aria-label="Nova etiqueta" placeholder="Nova etiqueta… (Enter)" className="input !w-auto min-w-[200px] flex-1" maxLength={60} />
          <datalist id={`tags-${contactId}`}>{suggestions.filter((s) => !tags.includes(s)).map((s) => <option key={s} value={s} />)}</datalist>
          <button className="btn-ghost" disabled={!val.trim()}>Juntar</button>
        </form>
      )}
      {error && <p role="alert" className="text-xs text-warn">{error}</p>}
    </div>
  );
}
