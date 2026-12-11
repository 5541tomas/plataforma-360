"use client";
import { useTransition } from "react";

/** Cancela uma sessão 1:1 depois de uma confirmação */
export function CancelBookingButton({ id, name, action }: { id: string; name: string; action: (fd: FormData) => Promise<void> }) {
  const [pending, start] = useTransition();
  const run = () => {
    if (!window.confirm(`Cancelar a sessão com ${name}?`)) return;
    const fd = new FormData();
    fd.set("id", id);
    start(() => action(fd));
  };
  return (
    <button type="button" onClick={run} disabled={pending} className="ml-auto min-h-9 rounded-lg border border-line px-3 text-xs font-medium text-warn hover:bg-warn-soft disabled:opacity-60">
      {pending ? "A cancelar…" : "Cancelar sessão"}
    </button>
  );
}
