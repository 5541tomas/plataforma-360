import { rpcArgs } from "@/lib/supabase/rpc";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { anonClient } from "@/lib/supabase/anon";
import { QuizRunner } from "@/components/QuizRunner";
import type { QuizConfig } from "@/lib/magnets";
import { submitMagnet } from "./actions";
import { utmFrom } from "@/lib/utm";
import type { Landing } from "@/lib/landing";
import { applyLanding, applyQuiz, findVariant, pickVariant, type Stats, type Variant } from "@/lib/variants";
import { NoirAbout, NoirBook, NoirDeliverables, NoirFinal, NoirHero, NoirHonest, NoirList, NoirProof, NoirShell, NoirTicker } from "@/components/noir/Noir";
import { StickyCta } from "@/components/noir/StickyCta";
import { ExecErrors, ExecHero, ExecNumbers, ExecProof, ExecStages, ExecStyles } from "@/components/noir/Exec";
import { AbCookie, MetaPixel } from "@/components/noir/Measure";
import { GuideForm } from "@/components/noir/GuideForm";
import { NoirQuiz } from "@/components/noir/NoirQuiz";
import { EditorialPage, FocusPage, LayoutStyles, PersonalPage, ShortPage } from "@/components/noir/Layouts";

export const dynamic = "force-dynamic";
/** Uma só chamada por pedido: o título da página e a página usam o mesmo resultado */
const peekMagnet = cache((org: string, slug: string) => anonClient().rpc("public_magnet_peek", { p_org: org, p_slug: slug }));
type MBase = { title: string; subtitle: string | null; org: string; author: string; proof?: { testimonials: string | null; count: number } };
type M = MBase & ({ kind: "guide"; config: Landing } | { kind: "quiz" | "ebook"; config: QuizConfig & { content?: string; landing?: Landing } });

export async function generateMetadata({ params }: { params: Promise<{ org: string; slug: string }> }) {
  const { org, slug } = await params;
  const { data } = await peekMagnet(org, slug);
  const m = data as { title: string; subtitle: string | null; author: string; config?: { intro?: string } } | null;
  if (!m) return { title: "Página indisponível" };
  const h = await headers();
  const metadataBase = new URL(`${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host") ?? "localhost"}`);
  const description = m.subtitle || m.config?.intro || "Descobre onde estás a perder clientes e o que mudar primeiro.";
  return { metadataBase, title: `${m.title} · ${m.author}`, description, openGraph: { title: m.title, description, type: "website", locale: "pt_PT" }, twitter: { card: "summary_large_image", title: m.title, description } };
}

export default async function MagnetPage({ params, searchParams }: { params: Promise<{ org: string; slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { org, slug } = await params;
  const sp = await searchParams;
  const u = utmFrom(sp);
  // Testes: link fixo (?v=c, anúncios) > a variante que a pessoa já viu (cookie) > divisão inteligente pelas que convertem melhor
  const jar = await cookies();
  const peek = await peekMagnet(org, slug);
  const pc = (peek.data as { id?: string; kind?: string; config?: Landing & { landing?: Landing }; variants?: Variant[] | null } | null);
  const vs = pc?.variants ?? [];
  let abKey = `nr_ab_${slug.replace(/[^a-z0-9-]/gi, "")}`, variant = "A";
  let V: Variant | null = null;
  const ab = (pc?.kind === "guide" ? pc?.config : pc?.config?.landing)?.ab;
  if (vs.length) {
    abKey = `nr_v_${slug.replace(/[^a-z0-9-]/gi, "")}`;
    const fixed = findVariant(vs, typeof sp.v === "string" ? sp.v : null), seen = findVariant(vs, jar.get(abKey)?.value);
    if (fixed) V = fixed; else if (seen && !seen.paused) V = seen;
    else { const { data: st } = await anonClient().rpc("public_variant_stats", { p_magnet: pc?.id ?? "" }); V = findVariant(vs, pickVariant(vs, (st ?? {}) as Stats)); }
    variant = V?.key ?? vs[0].key;
  } else {
    const saved = jar.get(abKey)?.value;
    variant = ab?.on && ab.lines?.length ? (saved === "A" || saved === "B" ? saved : Math.random() < 0.5 ? "A" : "B") : "A";
  }
  const ref = typeof sp.ref === "string" ? sp.ref.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 20) : "";
  const utm = JSON.stringify({ ...(u ?? {}), ...(ref ? { ref, ...(u?.source ? {} : { source: "referencia" }) } : {}), ...(vs.length ? { variant } : variant === "B" ? { variant: "B" } : ab?.on ? { variant: "A" } : {}) });
  const { data } = await anonClient().rpc("public_magnet", rpcArgs("public_magnet", { p_org: org, p_slug: slug, p_channel: u?.source ?? (ref ? "referencia" : null), p_variant: variant }));
  const m = data as (M & { pixel?: string | null }) | null;
  if (!m) notFound();
  let initial: number[] | undefined;
  try { initial = sp.passo === "contacto" && sp.r ? (JSON.parse(sp.r) as number[]) : undefined; } catch { initial = undefined; }

  // Estilo da marca (preto e dourado)
  const land00: Landing | undefined = m.kind === "guide" ? m.config : m.config.landing;
  const land1 = land00 && V ? applyLanding(land00, V) : land00;
  // Variantes com outra oferta: o botão do fim da página e o botão fixo dizem o mesmo que o do topo
  const land0 = land1 && V?.landing?.hero?.cta && land1.final ? { ...land1, final: { ...land1.final, cta: V.landing.hero.cta } } : land1;
  const land: Landing | undefined = land0 && !vs.length && variant === "B" && land0.ab ? { ...land0, hero: { ...land0.hero, lines: land0.ab.lines ?? land0.hero.lines, accent: land0.ab.accent ?? land0.hero.accent, lead: land0.ab.lead ?? land0.hero.lead } } : land0;
  // Um guia com variante em teste usa só as perguntas da variante
  const baseQuiz: QuizConfig = m.kind === "guide" ? { areas: [], questions: [], levels: [] } : m.config;
  const quizCfg = V?.quiz ? applyQuiz(baseQuiz, V) : baseQuiz;
  const isQuiz = m.kind === "quiz" || !!V?.quiz;
  if (land?.theme === "noir") {
    const areas = land.areas ?? [];
    const consent = land.consent ?? "Aceito receber mensagens. Sem spam, e paro quando me pedires.";
    const capture = !isQuiz
      ? <GuideForm org={org} slug={slug} areas={areas} consent={consent} cta={land.hero.cta ?? "MANDA-ME O GUIA"} note={land.hero.note} submit={submitMagnet} error={sp.erro} utm={utm} form={land.form} oneStep={V?.form?.oneStep} />
      : <NoirQuiz cfg={quizCfg} org={org} slug={slug} areas={areas} consent={consent} cta={land.hero.cta ?? "FAZER O TESTE"} note={land.hero.note} submit={submitMagnet} error={sp.erro} initial={initial} utm={utm} form={land.form} />;
    const anchor = isQuiz ? "#teste" : "#guia";
    if (land.layout) {
      const hasProof = !!(m.proof?.testimonials?.trim()) || (m.proof?.count ?? 0) >= 25;
      const proof = hasProof ? <NoirProof testimonials={m.proof?.testimonials} count={m.proof?.count} label={land.proofLabel ?? (land.exec ? "empresas já pediram o guia" : m.kind === "guide" ? "freelancers já pediram o guia" : "freelancers já fizeram o teste")} /> : null;
      const P = { l: land, title: m.title, form: capture, proof, anchor, isQuiz };
      return (
        <NoirShell l={land} skin={land.layout === "editorial" ? "ed" : land.layout === "personal" ? "ps" : "fc-skin"}>
          <LayoutStyles />
          {land.layout === "editorial" ? <EditorialPage {...P} /> : land.layout === "personal" ? <PersonalPage {...P} /> : land.layout === "short" ? <ShortPage {...P} /> : <FocusPage {...P} />}
          {land.layout !== "focus" && land.layout !== "short" && <StickyCta target={anchor} label={land.final?.cta ?? land.hero.cta ?? "QUERO"} />}
          {(vs.length || land.ab?.on) && <AbCookie name={abKey} value={variant} />}
          <MetaPixel id={m.pixel} />
        </NoirShell>
      );
    }
    if (land.exec) {
      const hasProof = !!(m.proof?.testimonials?.trim()) || (m.proof?.count ?? 0) >= 25;
      return (
        <NoirShell l={land}>
          <ExecStyles />
          <ExecHero h={land.hero} x={land.exec} form={capture} />
          {hasProof && <ExecProof><NoirProof testimonials={m.proof?.testimonials} count={m.proof?.count} label={land.proofLabel ?? "empresas já pediram o guia"} /></ExecProof>}
          {land.exec.stages && <ExecStages s={land.exec.stages} />}
          {land.list && <ExecErrors l={land.list} href={anchor} cta={land.final?.cta ?? land.hero.cta ?? "QUERO O GUIA"} />}
          {land.exec.numbers && <ExecNumbers n={land.exec.numbers} />}
          {land.deliverables && <NoirDeliverables d={land.deliverables} />}
          {land.about && <NoirAbout a={land.about} />}
          {land.final && <NoirFinal f={land.final} href={anchor} />}
          <StickyCta target={anchor} label={land.final?.cta ?? land.hero.cta ?? "QUERO"} />
          {(vs.length || land.ab?.on) && <AbCookie name={abKey} value={variant} />}
          <MetaPixel id={m.pixel} />
        </NoirShell>
      );
    }
    return (
      <NoirShell l={land}>
        <NoirHero h={land.hero}>
          {!isQuiz ? <div className="nr-hero-grid">{capture}<NoirBook title={m.title} author={land.brand ?? m.author} /></div> : capture}
          <NoirProof testimonials={m.proof?.testimonials} count={m.proof?.count} label={land.proofLabel ?? (m.kind === "guide" ? "freelancers já pediram o guia" : "freelancers já fizeram o teste")} />
        </NoirHero>
        {land.ticker && <NoirTicker items={land.ticker} />}
        {land.honest && <NoirHonest h={land.honest} />}
        {land.list && <div style={{ paddingTop: land.honest ? 0 : 120 }}><NoirList l={land.list} /></div>}
        {land.deliverables && <NoirDeliverables d={land.deliverables} />}
        {land.about && <NoirAbout a={land.about} />}
        {land.final && <NoirFinal f={land.final} href={anchor} />}
        <StickyCta target={anchor} label={land.final?.cta ?? land.hero.cta ?? "QUERO"} />
        {(vs.length || land.ab?.on) && <AbCookie name={abKey} value={variant} />}
        <MetaPixel id={m.pixel} />
      </NoirShell>
    );
  }

  return (
    <main className="min-h-screen bg-bg px-4 py-10">
      <div className="mx-auto flex w-full max-w-[600px] flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-lg font-bold text-white">{m.author.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</div>
          <p className="text-sm font-medium text-muted">{m.author}</p>
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.8px] sm:text-[40px]">{m.title}</h1>
          <p className="max-w-[520px] text-[16px] leading-relaxed text-ink-2">{m.subtitle || (m.kind === "guide" ? "" : m.config.intro)}</p>
        </div>
        {m.kind === "quiz" ? <QuizRunner cfg={m.config} org={org} slug={slug} submit={submitMagnet} error={sp.erro} initial={initial} utm={utm} /> : (
          <form action={submitMagnet} className="card flex flex-col gap-4">
            <div className="mx-auto flex h-40 w-32 flex-col justify-between rounded-lg bg-gradient-to-br from-[#0B1B33] to-[#0071E3] p-3 text-left text-white shadow-lg" aria-hidden="true">
              <span className="text-[8px] font-semibold uppercase tracking-[1px] opacity-70">Ebook gratuito</span><span className="text-[13px] font-bold leading-tight">{m.title}</span><span className="text-[8px] opacity-70">{m.author}</span>
            </div>
            {sp.erro && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn">{sp.erro}</p>}
            <input type="hidden" name="org" value={org} /><input type="hidden" name="slug" value={slug} />
            <div aria-hidden="true" className="absolute -left-[9999px]"><label>Site <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            <label className="flex flex-col gap-1.5"><span className="label">Nome</span><input name="name" required autoComplete="name" className="input" /></label>
            <label className="flex flex-col gap-1.5"><span className="label">Email</span><input name="email" type="email" required autoComplete="email" className="input" /></label>
            <label className="flex items-start gap-2 text-sm text-ink-2"><input type="checkbox" name="consent" className="mt-0.5 h-4 w-4" /> Quero receber dicas de vendas por email. Posso cancelar a qualquer momento.</label>
            <button className="btn !min-h-12 text-base">Ler o ebook agora</button>
          </form>
        )}
        <p className="text-center text-xs text-muted">{m.org}</p>
      </div>
    </main>
  );
}
