"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { markChatRead, replyWhatsApp } from "@/app/(app)/crm/conversas/actions";

/** Caixa de resposta + atualização automática da conversa (novas mensagens chegam pelo webhook) */
export function ChatReply({ chatId, canWrite, ready }: { chatId: string; canWrite: boolean; ready: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    void markChatRead(chatId);
    const t = setInterval(() => { router.refresh(); void markChatRead(chatId); }, 8000);
    return () => clearInterval(t);
  }, [chatId, router]);

  const submit = () => start(async () => {
    setError(null);
    const r = await replyWhatsApp(chatId, text);
    if (r.ok) { setText(""); router.refresh(); box.current?.focus(); } else setError(r.error);
  });

  if (!canWrite) return null;
  if (!ready) return <p className="text-sm text-warn">O WhatsApp não está ligado. Liga-o em Definições → WhatsApp para responderes daqui.</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <label className="sr-only" htmlFor="wa-reply">Resposta</label>
        <textarea id="wa-reply" ref={box} value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Escreve a resposta…"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); if (text.trim() && !pending) submit(); } }}
          className="input min-h-12 flex-1 resize-y py-2.5" />
        <button disabled={pending || !text.trim()} className="btn !min-h-12 disabled:opacity-50">{pending ? "A enviar…" : "Enviar"}</button>
      </div>
      <p className="text-xs text-muted">Enter envia · Shift+Enter muda de linha</p>
      {error && <p role="alert" className="text-sm text-warn">{error}</p>}
    </form>
  );
}

/** Atualiza a lista de conversas de tempos a tempos */
export function ChatListRefresh() {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), 15000); return () => clearInterval(t); }, [router]);
  return null;
}
