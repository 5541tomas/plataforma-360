export function Progress({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-1.5 rounded-full bg-soft overflow-hidden ${className}`} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: React.ReactNode; tone?: "good" | "warn" }) {
  const toneCls = tone === "good" ? "text-good font-medium" : tone === "warn" ? "text-warn font-medium" : "text-muted";
  return (
    <div className="card lift relative flex flex-col gap-2.5 overflow-hidden !p-[22px]">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-accent via-[#5AA9F0] to-[#C9A55C] opacity-80" />
      <div className="text-[13px] font-medium text-muted">{label}</div>
      <div className="display text-[32px] font-semibold leading-tight">{value}</div>
      {hint && <div className={`text-[13px] ${toneCls}`}>{hint}</div>}
    </div>
  );
}

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        {eyebrow && <div className="text-[12px] font-semibold uppercase tracking-[1.4px] text-accent-ink">{eyebrow}</div>}
        <h1 className="display text-[34px] leading-[1.1]">{title}</h1>
      </div>
      {children && <div className="flex flex-wrap items-center gap-2.5">{children}</div>}
    </header>
  );
}

export function Empty({ children, action }: { children: React.ReactNode; action?: { href: string; label: string } }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#D9D9DF] bg-white/60 px-4 py-10 text-center text-sm text-muted">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-lg text-accent">✦</span>
      <div className="max-w-[420px]">{children}</div>
      {action && <a href={action.href} className="btn-ghost !min-h-9 mt-1">{action.label}</a>}
    </div>
  );
}

/** Formulário "abrir/fechar" sem JavaScript, via <details> */
export function Disclosure({ label, children, primary = false, open = false }: { label: string; children: React.ReactNode; primary?: boolean; open?: boolean }) {
  return (
    <details className="group relative" open={open || undefined}>
      <summary className={`${primary ? "btn" : "btn-ghost"} list-none cursor-pointer [&::-webkit-details-marker]:hidden`}>{label}</summary>
      <div className="absolute right-0 z-20 mt-2 w-[min(92vw,380px)] card !p-5 shadow-xl border border-line">{children}</div>
    </details>
  );
}
