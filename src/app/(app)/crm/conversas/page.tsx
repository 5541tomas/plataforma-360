import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireModule, canWrite } from "@/lib/context";
import { Empty, PageHeader } from "@/components/ui";
import { ChatListRefresh, ChatReply } from "@/components/ChatReply";
import { channelReady } from "@/lib/messaging";
import { allWithRequired } from "@/lib/supabase/rows";

export const metadata = { title: "Conversas" };
export const dynamic = "force-dynamic";

const time = (iso: string) => {
  const d = new Date(iso), now = new Date();
  const sameDay = d.toLocaleDateString("pt-PT", { timeZone: "Europe/Lisbon" }) === now.toLocaleDateString("pt-PT", { timeZone: "Europe/Lisbon" });
  return d.toLocaleString("pt-PT", sameDay ? { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon" } : { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon" });
};
const prettyPhone = (p: string | null) => (p ? `+${p.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4")}` : "Número oculto");
const KIND: Record<string, string> = { image: "📷 Imagem", video: "🎬 Vídeo", audio: "🎤 Áudio", voice: "🎤 Áudio", ptt: "🎤 Áudio", document: "📄 Documento", sticker: "Autocolante", location: "📍 Localização", contact: "👤 Contacto", call: "📞 Chamada" };
const STATUS: Record<string, string> = { sent: "✓", delivered: "✓✓", read: "✓✓ lida", played: "✓✓ ouvida", failed: "falhou", pending: "…" };

export default async function ConversasPage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const ctx = await requireModule("crm");
  const write = canWrite(ctx, "crm");
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: chatRows } = await supabase.from("v_wa_chats").select("chat_id, phone, name, contact_id, last_body, last_direction, last_at, unread")
    .eq("org_id", ctx.org.id).order("last_at", { ascending: false }).limit(150);
  const chats = allWithRequired(chatRows, ["chat_id", "last_at"]);
  const current = sp.c ? chats.find((c) => c.chat_id === sp.c) ?? null : null;
  const { data: msgRows } = current
    ? await supabase.from("wa_messages").select("id, direction, body, kind, status, created_at").eq("org_id", ctx.org.id).eq("chat_id", current.chat_id).order("created_at", { ascending: false }).limit(300)
    : { data: [] };
  const msgs = [...(msgRows ?? [])].reverse();
  const ready = channelReady("whatsapp");
  const title = (c: { name: string | null; phone: string | null }) => c.name ?? prettyPhone(c.phone);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader eyebrow="CRM" title="Conversas" />
      <ChatListRefresh />
      {chats.length === 0 ? (
        <Empty>Ainda não há conversas. {ready ? "Quando um cliente te escrever no WhatsApp, a conversa aparece aqui." : "Liga o WhatsApp em Definições para receberes e responderes às mensagens aqui."}</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-[320px_1fr]">
          <nav aria-label="Conversas" className={`card flex max-h-[70vh] flex-col gap-0 overflow-y-auto !p-0 ${current ? "hidden md:flex" : ""}`}>
            {chats.map((c) => (
              <Link key={c.chat_id} href={`/crm/conversas?c=${encodeURIComponent(c.chat_id)}`} aria-current={current?.chat_id === c.chat_id ? "page" : undefined}
                className={`flex flex-col gap-0.5 border-b border-line px-4 py-3 last:border-0 hover:bg-[#F7F7F9] ${current?.chat_id === c.chat_id ? "bg-[#F2F2F5]" : ""}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className={`truncate text-sm ${c.unread ? "font-semibold" : "font-medium"}`}>{title(c)}</span>
                  <span className="shrink-0 text-xs text-muted">{c.last_direction === "in" && Date.now() - new Date(c.last_at).getTime() > 2 * 36e5 ? <span className="mr-1.5 rounded-full bg-warn-soft px-1.5 py-0.5 text-[10px] font-semibold text-warn">sem resposta</span> : null}{time(c.last_at)}</span>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs text-ink-2">{c.last_direction === "out" ? "Tu: " : ""}{c.last_body || "—"}</span>
                  {(c.unread ?? 0) > 0 && <span className="shrink-0 rounded-full bg-accent px-1.5 text-[11px] font-semibold text-white" aria-label={`${c.unread} por ler`}>{c.unread}</span>}
                </span>
              </Link>
            ))}
          </nav>

          {current ? (
            <section aria-label={`Conversa com ${title(current)}`} className="card flex flex-col gap-3">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                <div className="flex flex-col">
                  <Link href="/crm/conversas" className="text-xs text-muted md:hidden">‹ Conversas</Link>
                  <h2 className="h2">{title(current)}</h2>
                  <span className="text-xs text-muted">{prettyPhone(current.phone)}</span>
                </div>
                {current.contact_id
                  ? <Link href={`/crm/contactos/${current.contact_id}`} className="btn-ghost !min-h-9 text-sm">Ver contacto</Link>
                  : <span className="text-xs text-muted">Ainda não é contacto do CRM</span>}
              </header>
              <ol className="flex max-h-[55vh] flex-col gap-2 overflow-y-auto pr-1">
                {msgs.map((m) => (
                  <li key={m.id} className={`flex ${m.direction === "out" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${m.direction === "out" ? "bg-[#DCF8C6] text-ink" : "bg-[#F2F2F5] text-ink"}`}>
                      <p className="whitespace-pre-line break-words">{m.body || KIND[m.kind] || "Mensagem sem texto"}</p>
                      <p className="mt-0.5 text-right text-[11px] text-muted">{time(m.created_at)}{m.direction === "out" && m.status ? ` · ${STATUS[m.status] ?? m.status}` : ""}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <ChatReply chatId={current.chat_id} canWrite={write} ready={ready} name={current.name ?? undefined} />
            </section>
          ) : (
            <div className="hidden md:block"><Empty>Escolhe uma conversa.</Empty></div>
          )}
        </div>
      )}
    </div>
  );
}
