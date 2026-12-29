"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { syncTasksNow } from "./actions";

/** Sincroniza com o Google Tasks ao abrir, de 3 em 3 minutos e ao voltar ao separador */
export function GoogleSync({ connected, error: initialError }: { connected: boolean; error: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const run = useCallback(async () => {
    setBusy(true);
    try { const r = await syncTasksNow(); setError(r.ok ? null : (r.error ?? "Erro ao sincronizar.")); if (r.changed) router.refresh(); }
    catch { setError("Não consegui sincronizar."); }
    finally { setBusy(false); }
  }, [router]);
  useEffect(() => {
    if (!connected) return;
    run();
    const t = setInterval(run, 180_000);
    const vis = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, [connected, run]);
  if (!connected) return <div className="text-[13px] text-muted">Liga a tua conta Google em <Link href="/definicoes" className="text-accent-ink hover:underline">Definições</Link> para sincronizar estas tarefas com o Google Tasks.</div>;
  return (
    <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
      <span className={error ? "text-warn" : ""}>{error ? `Google Tasks: ${error}` : busy ? "A sincronizar com o Google Tasks…" : "Sincronizado com o Google Tasks"}</span>
      <button onClick={run} disabled={busy} className="rounded-full border border-line px-3 py-1 text-ink-2 hover:border-[#C7C7CC]">Sincronizar agora</button>
    </div>
  );
}
