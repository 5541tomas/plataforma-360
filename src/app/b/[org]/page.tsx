import { notFound } from "next/navigation";
import { anonClient } from "@/lib/supabase/anon";
import { BookingPicker } from "@/components/BookingPicker";
import { cfgOf, freeSlots, type BookingCfg } from "@/lib/booking";
import { book } from "./actions";
import { NoirShell } from "@/components/noir/Noir";

export const dynamic = "force-dynamic";
export const metadata = { title: "Marcar reunião" };
type Info = { org: string; author: string; booking: BookingCfg; busy: [string, string][] };

export default async function BookingPage({ params, searchParams }: { params: Promise<{ org: string }>; searchParams: Promise<{ r?: string; erro?: string; h?: string }> }) {
  const { org } = await params;
  const sp = await searchParams;
  const sb = anonClient();
  const { data } = await sb.rpc("public_booking_info", { p_org: org });
  const info = data as Info | null;
  if (!info) notFound();
  const cfg = cfgOf(info.booking);
  const days = freeSlots(cfg, info.busy);
  let firstName: string | undefined;
  if (sp.r && /^[0-9a-f-]{36}$/.test(sp.r)) { const { data: r } = await sb.rpc("public_magnet_result", { p_rid: sp.r }); firstName = (r as { first_name?: string } | null)?.first_name ?? undefined; }

  return (
    <NoirShell l={{ brand: info.author.toUpperCase(), edition: "CONVERSA DE DIAGNÓSTICO" }}><main className="bk-noir px-4 pb-16 pt-4">
      <div className="mx-auto flex w-full max-w-[600px] flex-col gap-6">
        <div className="flex flex-col items-center gap-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[3.5px] text-accent">Conversa 1:1</p>
          <h1 className="text-[34px] font-bold leading-[1.08] tracking-[-0.5px] sm:text-[40px]">{cfg.title}</h1>
          <p className="max-w-[480px] text-[16px] leading-relaxed text-ink-2">{cfg.intro}</p>
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[13px] text-ink-2">
            <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent" />{cfg.duration} minutos</li>
            <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent" />{cfg.location}</li>
            <li className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-accent" />Sem custos nem compromisso</li>
          </ul>
        </div>
        <div className="mx-auto flex max-w-[440px] items-center gap-3.5 rounded-[4px] border border-line bg-card px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/thomas-sobre.jpg" alt={info.author} width={52} height={52} className="h-[52px] w-[52px] shrink-0 rounded-full object-cover" />
          <p className="text-[13.5px] leading-snug text-ink-2"><b className="font-semibold text-ink">{info.author}</b><br />Vamos olhar para o teu negócio com calma e sais com um plano escrito.</p>
        </div>
        <BookingPicker days={days} org={org} rid={sp.r} firstName={firstName} duration={cfg.duration} submit={book} error={sp.erro} initial={sp.h} />
        <p className="text-center text-xs text-muted">{info.org}</p>
      </div>
    </main></NoirShell>
  );
}
