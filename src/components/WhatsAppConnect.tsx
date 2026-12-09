"use client";
import { useCallback, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { connectWhatsApp, disconnectWhatsApp, whatsappLinkState, type WhatsAppLink } from "@/app/(app)/definicoes/integration-actions";

/** Ligar o número: gera o QR no servidor OpenWA e mostra-o aqui até o telemóvel o ler */
export function WhatsAppConnect({ ready }: { ready: boolean }) {
  const router = useRouter();
  const [link, setLink] = useState<WhatsAppLink | null>(null);
  const [pending, start] = useTransition();
  const polling = link?.state === "qr" || link?.state === "waiting";

  const poll = useCallback(async () => {
    const next = await whatsappLinkState();
    setLink(next);
    if (next.state === "ready") router.refresh();
  }, [router]);

  useEffect(() => {
    if (!polling) return;
    const t = setInterval(() => { void poll(); }, 3000);
    return () => clearInterval(t);
  }, [polling, poll]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {!ready && <button type="button" disabled={pending} onClick={() => start(async () => setLink(await connectWhatsApp()))} className="btn !min-h-10 disabled:opacity-50">{pending ? "A preparar…" : "Ligar o WhatsApp"}</button>}
        {ready && <button type="button" disabled={pending} onClick={() => start(async () => { setLink(await connectWhatsApp()); })} className="btn-ghost !min-h-10 disabled:opacity-50">{pending ? "A verificar…" : "Verificar ligação"}</button>}
        {ready && <button type="button" disabled={pending} onClick={() => { if (window.confirm("Desligar este número da plataforma? Deixas de enviar e receber mensagens aqui até o voltares a ligar.")) start(async () => { setLink(await disconnectWhatsApp()); router.refresh(); }); }} className="btn-ghost !min-h-10 text-warn disabled:opacity-50">Desligar número</button>}
      </div>
      {link && <p role="status" className={`text-sm ${link.state === "error" || link.state === "not_configured" ? "text-warn" : link.state === "ready" ? "text-good" : "text-ink-2"}`}>{link.message}</p>}
      {link?.state === "qr" && (link.qr
        ? <img src={link.qr} alt="Código QR para ligar o WhatsApp" width={264} height={264} className="h-[264px] w-[264px] rounded-xl border border-line bg-white p-2" />
        : <p className="text-sm text-muted">A gerar o código…</p>)}
    </div>
  );
}
