import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { anonClient } from "@/lib/supabase/anon";
import type { Landing } from "@/lib/landing";
import { cfgOf, freeSlots, type BookingCfg } from "@/lib/booking";
import { NoirAbout, NoirShell } from "@/components/noir/Noir";
import { MetaPixel } from "@/components/noir/Measure";
import { AutoOpen } from "@/components/noir/AutoOpen";
import { channelReady } from "@/lib/messaging";
import { PME_STAGES } from "@/lib/variants-content";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quase lá", robots: { index: false } };
type G = { kind: string; title: string; config: Landing; first_name: string | null; area: string | null; company?: string | null; domain_path?: string | null; scores?: Record<string, number> | null; whatsapp: string | null; keyword: string | null; guide_url: string | null; booking_url: string | null; meeting_url: string | null; quiz_link: string | null; author: string; pixel?: string | null };
const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("pt-PT", { timeZone: "Europe/Lisbon", ...o }).format(new Date(iso));

export default async function GuideThanks({ params }: { params: Promise<{ rid: string }> }) {
  const { rid } = await params;
  if (!/^[0-9a-f-]{36}$/.test(rid)) notFound();
  const sb = anonClient();
  const { data } = await sb.rpc("public_magnet_result", { p_rid: rid });
  const g = data as G | null;
  if (!g || g.kind !== "guide") notFound();
  const l = g.config;
  const me = (l.brand ?? g.author).split(" ")[0].toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const who = g.company ? `, da ${g.company},` : g.area && !l.form ? `, trabalho em ${g.area.toLowerCase()}` : "";
  const msg = `Olá ${me}! Sou ${g.first_name ?? ""}${who} e quero receber o guia gratuito “${g.title}”.${g.keyword ? ` ${g.keyword}` : ""}`;
  const auto = channelReady("whatsapp"); // o guia já saiu sozinho por WhatsApp
  const wa = g.whatsapp ? `https://wa.me/${g.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}` : null;

  // Próximas vagas livres da agenda (um clique e fica escolhida)
  let slots: { iso: string; href: string }[] = [], duration = 30;
  const bslug = g.booking_url?.match(/^\/b\/([^?]+)/)?.[1];
  if (bslug) {
    const { data: info } = await sb.rpc("public_booking_info", { p_org: bslug });
    const i = info as { booking: BookingCfg; busy: [string, string][] } | null;
    if (i) {
      const cfg = cfgOf(i.booking); duration = cfg.duration;
      const days = freeSlots(cfg, i.busy);
      // uma vaga por dia, nos 3 primeiros dias com vagas (manhã se houver)
      slots = days.slice(0, 3).map((d) => d.slots[Math.min(1, d.slots.length - 1)]).filter(Boolean).map((iso) => ({ iso, href: `/b/${bslug}?r=${rid}&h=${encodeURIComponent(iso)}` }));
    }
  }
  const meet = g.meeting_url || g.booking_url;
  const host = ((await headers()).get("x-forwarded-host") ?? (await headers()).get("host") ?? "").split(":")[0];
  const onBrand = !/(^localhost$|^127\.|\.netlify\.app$|^app\.)/.test(host);
  const guideHref = g.guide_url && onBrand ? (g.domain_path ? `/guia/${g.domain_path}` : "/guia") : g.guide_url;
  const quizHref = g.quiz_link && onBrand ? "/diagnostico" : g.quiz_link;

  return (
    <NoirShell l={l}>
      {wa && !auto && <AutoOpen href={wa} id={rid} />}
      {typeof g.scores?.sim === "number" && (() => {
        const yes = g.scores!.sim, D = l.diag, ds = D ? (yes >= 7 ? D.hi : yes >= 4 ? D.mid : D.lo) : null;
        const stage = ds ? ds.name : yes >= 7 ? "Depende do dono" : yes >= 4 ? "Depende de pessoas" : "Depende do sistema", st = ds ?? PME_STAGES[stage];
        return (
          <section className="nr-pad" style={{ paddingTop: 30 }}><div className="nr-wrap">
            <p className="nr-eyebrow nr-kicker">O TEU AUTODIAGNÓSTICO</p>
            <p className="nr-lead" style={{ marginTop: 0 }}>Marcaste <b className="nr-b">{yes} «sim»</b> em 10. {D?.label ?? "A tua máquina comercial:"}</p>
            <h2 className="nr-h2" style={{ marginTop: 14 }}><span className="nr-accent">{stage}.</span></h2>
            <p className="nr-after" style={{ marginTop: 22 }}>{st.text}</p>
            <div className="nr-card" style={{ maxWidth: 760 }}><p className="nr-eyebrow" style={{ marginBottom: 10 }}>POR ONDE COMEÇAR</p><p style={{ margin: 0, color: "var(--soft)", lineHeight: 1.65 }}>{st.next}</p></div>
          </div></section>
        );
      })()}
      <section className="nr-hero nr-pad">
        <div className="nr-wrap nr-hero-copy nophoto" style={{ paddingTop: 30, paddingBottom: 70 }}>
          <p className="nr-eyebrow nr-kicker">FALTA SÓ UM PASSO</p>
          <h1 className="nr-h1">QUASE LÁ,<br /><span className="nr-accent">{(g.first_name ?? "").toLowerCase() || "tu"}.</span></h1>
          <p className="nr-lead">{auto && g.whatsapp ? <>O guia chega ao teu <b className="nr-b">WhatsApp</b> e ao teu email <b className="nr-b">dentro de 5 minutos</b>. Entretanto, se quiseres ir mais rápido, marca já uma conversa abaixo.</> : wa ? <>Abrimos o teu WhatsApp com a mensagem já escrita. <b className="nr-b">Carrega em enviar</b> e o guia chega-te por lá. Também te envio o guia por email dentro de 5 minutos.</> : <>O guia chega ao teu email dentro de 5 minutos. Se não o vires, espreita a pasta Promoções ou Spam.</>}</p>
          <div className="nr-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {g.guide_url && <a className={wa && !auto ? "nr-ghost" : "nr-cta"} href={guideHref!} target="_blank" rel="noopener noreferrer"><span>{wa && !auto ? "OU LÊ JÁ O GUIA" : "LER O GUIA AGORA"}</span><span>↓</span></a>}
            {wa && !auto && <a className="nr-cta" href={wa}><span>RECEBER NO WHATSAPP</span><span className="arw">→</span></a>}
            {wa && !auto && <p className="nr-note" style={{ margin: 0 }}>Não abriu? Carrega no botão. No computador, abre o WhatsApp Web.</p>}
            {wa && auto && <p className="nr-note" style={{ margin: 0 }}>Passaram mais de 10 minutos e não chegou? <a href={wa}>Pede aqui</a>.</p>}
          </div>
        </div>
      </section>

      {slots.length > 0 && (
        <section className="nr-pad" style={{ paddingBottom: 90 }}><div className="nr-wrap" style={{ maxWidth: 980 }}>
          <p className="nr-eyebrow" style={{ marginBottom: 18 }}>QUERES IR MAIS RÁPIDO?</p>
          <h2 className="nr-h2" style={{ fontSize: "clamp(2rem,5vw,3.8rem)" }}>{l.thanks?.meetTitle ? <>{l.thanks.meetTitle.replace(/\.$/, "")}.</> : <>{duration} minutos com o {me}.</>}<br /><span className="nr-accent">Sem custos.</span></h2>
          <p className="nr-after" style={{ marginTop: 22 }}>{l.thanks?.meetText ?? "Olhamos para o teu negócio, vemos qual dos 7 erros te está a custar mais e sais com 3 prioridades claras."} Escolhe uma hora:</p>
          <div className="nr-ab" style={{ margin: "28px 0 0", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", maxWidth: "none" }}>
            {slots.map((s) => (
              <a key={s.iso} href={s.href} className="nr-a" style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="nr-eyebrow" style={{ textTransform: "uppercase" }}>{fmt(s.iso, { weekday: "long" })}</span>
                <span style={{ fontWeight: 900, fontSize: "2.2rem", color: "#fff", lineHeight: 1 }}>{fmt(s.iso, { hour: "2-digit", minute: "2-digit" })}</span>
                <span style={{ color: "var(--muted)", fontSize: 13 }}>{fmt(s.iso, { day: "numeric", month: "long" })} · <span style={{ color: "var(--gold)", fontWeight: 700 }}>Marcar →</span></span>
              </a>
            ))}
          </div>
          <p className="nr-note" style={{ marginTop: 18 }}><a href={g.booking_url!}>Ver todos os horários →</a></p>
        </div></section>
      )}

      <section className="nr-pad" style={{ paddingBottom: 120 }}><div className="nr-wrap">
        <p className="nr-eyebrow" style={{ marginBottom: 28 }}>ENQUANTO LÊS</p>
        <div className="nr-ab" style={{ margin: 0, maxWidth: 980 }}>
          {g.quiz_link && l.thanks?.quiz !== false && <a className="nr-b-opt" href={quizHref!}><div><p className="nr-eyebrow">2 MINUTOS</p><h3>Descobre quantos dos 7 pecados estás a cometer.</h3></div><span className="go"><span>FAZER O TESTE</span><span>→</span></span></a>}
          {meet && !slots.length && <a className="nr-a" href={meet} style={{ textDecoration: "none" }}><p className="nr-eyebrow">30 MINUTOS · SEM CUSTOS</p><h3 style={{ color: "#fff", textDecoration: "none", fontStyle: "italic" }}>Conversa de diagnóstico com o {me}.</h3><p>Vemos onde estás a perder dinheiro e sais com 3 prioridades. <span style={{ color: "var(--gold)", fontWeight: 700 }}>Escolher hora →</span></p></a>}
        </div>
      </div></section>
      {l.about && <NoirAbout a={l.about} />}
      <MetaPixel id={g.pixel} event="Lead" />
    </NoirShell>
  );
}
