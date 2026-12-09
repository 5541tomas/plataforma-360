import type { Landing } from "@/lib/landing";
import { advice, levelOf, type QuizConfig } from "@/lib/magnets";
import { NoirAbout, NoirShell, NoirList } from "./Noir";
import type { VariantQuiz } from "@/lib/variants";

const eur = (n: number) => new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 0 }).format(n) + " €";
const LEAK_FIX: Record<string, string> = {
  "Preço abaixo do mínimo": "Estás a cobrar abaixo do teu preço mínimo. Faz a conta com a calculadora do guia (custos, impostos, férias e as horas que não faturas) e nunca vendas abaixo dela.",
  "Descontos": "Os descontos estão a comer o teu lucro. Decide antes de cada conversa até onde podes ir, e se o valor desce, o âmbito também desce.",
  "Meses vazios": "Os meses vazios começam quando estás cheio e deixas de procurar clientes. Reserva 45 minutos por dia para gerar oportunidades, sempre.",
  "Propostas perdidas": "Estás a perder propostas pelo caminho. Antes de enviares o preço, faz 3 perguntas e marca logo a reunião para a rever em conjunto.",
};

type Res = { config: QuizConfig & VariantQuiz & { landing: Landing }; scores: Record<string, number>; total: number; first_name: string | null; author: string;
  whatsapp: string | null; guide_link: string | null; guide_url?: string | null; guide_title: string | null; meeting_url: string | null; booking_url: string | null };

/** "Cometes N dos 7 pecados" — resultado do teste no estilo da marca */
export function NoirResult({ r }: { r: Res }) {
  const cfg = r.config, l = cfg.landing;
  const committed = cfg.areas.map((a) => (r.scores[a.key] ?? 0) < 67);
  const n = committed.filter(Boolean).length;
  const worst = [...cfg.areas].sort((a, b) => (r.scores[a.key] ?? 0) - (r.scores[b.key] ?? 0))[0];
  const level = levelOf(cfg, r.total);
  const meet = r.meeting_url || r.booking_url;
  const me = (l.brand ?? r.author).split(" ")[0].toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const wa = r.whatsapp ? `https://wa.me/${r.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${me}! Fiz o teste e cometo ${n} dos 7 pecados. Quero receber o guia “Os 7 Erros do Freelancer”. PECADOS`)}` : null;
  const list = { title: n === 0 ? "ZERO PECADOS" : "OS TEUS PECADOS", accent: "um a um.", intro: "Os riscados estás a fazer bem. Os outros têm correção — e é mais simples do que parece.",
    items: cfg.areas.map((a, i) => ({ t: a.name + ".", d: committed[i] ? advice(a, r.scores[a.key] ?? 0) : "Aqui estás a fazer bem. Mantém." })) };
  const mode = cfg.result_mode ?? "sins";
  const waMsg = (t: string) => r.whatsapp ? `https://wa.me/${r.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${me}! ${t} Quero receber o guia “Os 7 Erros do Freelancer”. PECADOS`)}` : null;
  const ctas = (link: string | null) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {link && <a className="nr-cta" href={link}><span>RECEBER O GUIA NO WHATSAPP</span><span className="arw">→</span></a>}
      {r.guide_url && <a className="nr-ghost" href={r.guide_url} target="_blank" rel="noopener noreferrer"><span>LER JÁ O GUIA COM A CORREÇÃO</span><span>↓</span></a>}
      {meet && <a className="nr-ghost" id="reuniao" href={meet}><span>CONVERSA DE DIAGNÓSTICO</span><span>→</span></a>}
    </div>
  );
  const shell = (top: React.ReactNode, below?: React.ReactNode) => (
    <NoirShell l={{ ...l, edition: "O TEU RESULTADO" }}>
      <section className="nr-hero nr-pad"><div className="nr-wrap nr-hero-copy nophoto" style={{ paddingTop: 30, paddingBottom: 90 }}>
        <p className="nr-eyebrow nr-kicker">{(r.first_name ?? "").toUpperCase()}{r.first_name ? ", " : ""}A VERDADE</p>
        {top}
      </div></section>
      {below}
      {l.about && <NoirAbout a={l.about} />}
    </NoirShell>
  );

  if (mode === "score") {
    return shell(<>
      <p className="nr-lead" style={{ marginTop: 0, fontSize: "1.3rem" }}>A tua nota como vendedor</p>
      <div className="nr-score">{r.total}<small> /100.</small></div>
      <div style={{ marginTop: 34 }}><span className="nr-chip">{level.name}</span></div>
      <p className="nr-lead">{level.text}</p>
      <div className="nr-card"><p className="nr-eyebrow" style={{ marginBottom: 12 }}>O TEU PONTO MAIS FRACO</p><h2 className="nr-q-title" style={{ marginBottom: 12 }}>{worst.name}.</h2>
        <p style={{ margin: "0 0 22px", color: "var(--soft)", lineHeight: 1.65 }}>{advice(worst, r.scores[worst.key] ?? 0)}</p>{ctas(waMsg(`Fiz o diagnóstico e tive ${r.total}/100.`))}</div>
    </>, <NoirList l={list} ok={committed.map((c) => !c)} />);
  }
  if (mode === "top") {
    return shell(<>
      <p className="nr-lead" style={{ marginTop: 0, fontSize: "1.3rem" }}>O erro que mais te está a custar clientes é</p>
      <h1 className="nr-h1" style={{ fontSize: "clamp(2.2rem,6vw,4.4rem)", marginTop: 18 }}><span className="nr-accent">{worst.name}.</span></h1>
      <div className="nr-card"><p className="nr-eyebrow" style={{ marginBottom: 12 }}>COMEÇA POR AQUI</p>
        <p style={{ margin: "0 0 22px", color: "var(--soft)", lineHeight: 1.65 }}>{advice(worst, r.scores[worst.key] ?? 0)}</p>{ctas(waMsg(`Fiz o teste rápido: o meu erro n.º 1 é «${worst.name}».`))}</div>
    </>, <NoirList l={list} ok={committed.map((c) => !c)} />);
  }
  if (mode === "money") {
    const loss = Number(r.scores.perda ?? 0);
    const parts = Object.keys(LEAK_FIX).map((k) => [k, Number(r.scores[k] ?? 0)] as [string, number]).sort((a, b) => b[1] - a[1]);
    const topLeak = parts[0];
    return shell(<>
      <p className="nr-lead" style={{ marginTop: 0, fontSize: "1.3rem" }}>Estás a deixar na mesa cerca de</p>
      <div className="nr-score" style={{ fontSize: "clamp(4.5rem,16vw,11rem)" }}>{eur(loss)}<small> por mês.</small></div>
      <p className="nr-lead">É uma estimativa com os números que deste, mas mostra onde está o dinheiro: {loss > 0 ? <>em 12 meses, são <b className="nr-b">{eur(loss * 12)}</b>.</> : "não encontrámos fugas grandes. Agora é subir o preço."}</p>
      <div className="nr-card"><p className="nr-eyebrow" style={{ marginBottom: 12 }}>A MAIOR FUGA</p><h2 className="nr-q-title" style={{ marginBottom: 12 }}>{topLeak[1] > 0 ? `${topLeak[0]}: ${eur(topLeak[1])}/mês` : "Sem fugas grandes"}.</h2>
        <p style={{ margin: "0 0 22px", color: "var(--soft)", lineHeight: 1.65 }}>{topLeak[1] > 0 ? LEAK_FIX[topLeak[0]] : "Estás a fazer muita coisa bem. O guia ajuda-te a subir o preço sem perder clientes."}</p>{ctas(waMsg(`Fiz o diagnóstico e estou a deixar cerca de ${eur(loss)} por mês na mesa.`))}</div>
    </>, <section className="nr-list nr-pad"><div className="nr-wrap"><div className="nr-list-head"><h2 className="nr-h2">ONDE ESTÁ<br /><span className="nr-accent">a fuga.</span></h2><p className="nr-list-intro">Estimativa mensal, com os teus números.</p></div>
      {parts.map(([k, v], i) => <div key={k} className="nr-sin"><span className="num">{String(i + 1).padStart(2, "0")}</span><span className="t">{k}</span><span className="d">{v > 0 ? `≈ ${eur(v)} por mês` : "Sem fuga aqui."}</span></div>)}</div></section>);
  }
  if (mode === "profile" && cfg.profiles) {
    const p = cfg.profiles[Number(r.scores.perfil ?? 0)] ?? cfg.profiles[0];
    return shell(<>
      <p className="nr-lead" style={{ marginTop: 0, fontSize: "1.3rem" }}>O teu perfil de vendedor</p>
      <h1 className="nr-h1" style={{ fontSize: "clamp(2.4rem,7vw,5rem)", marginTop: 14 }}><span className="nr-accent">{p.name}.</span></h1>
      <p className="nr-lead"><b className="nr-b">{p.tagline}</b> {p.text}</p>
      <div className="nr-card"><p className="nr-eyebrow" style={{ marginBottom: 12 }}>O QUE MUDAR PRIMEIRO</p>
        <p style={{ margin: "0 0 22px", color: "var(--soft)", lineHeight: 1.65 }}>{p.fix}</p>{ctas(waMsg(`Fiz o diagnóstico e sou «${p.name}».`))}</div>
    </>, <section className="nr-list nr-pad"><div className="nr-wrap"><div className="nr-list-head"><h2 className="nr-h2">OS 4<br /><span className="nr-accent">perfis.</span></h2><p className="nr-list-intro">O teu está em destaque. Os outros também te podem dizer alguma coisa.</p></div>
      {cfg.profiles.map((x, i) => <div key={x.key} className={`nr-sin ${x.key === p.key ? "" : "ok"}`}><span className="num">{String(i + 1).padStart(2, "0")}</span><span className="t">{x.name}</span><span className="d">{x.tagline}</span></div>)}</div></section>);
  }

  return (
    <NoirShell l={{ ...l, edition: "O TEU RESULTADO" }}>
      <section className="nr-hero nr-pad">
        <div className="nr-wrap nr-hero-copy nophoto" style={{ paddingTop: 30, paddingBottom: 90 }}>
          <p className="nr-eyebrow nr-kicker">{(r.first_name ?? "").toUpperCase()}{r.first_name ? ", " : ""}A VERDADE</p>
          <p className="nr-lead" style={{ marginTop: 0, fontSize: "1.3rem" }}>Cometes</p>
          <div className="nr-score">{n}<small> dos 7 pecados.</small></div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginTop: 34 }}><span className="nr-chip">{level.name}</span><span style={{ color: "var(--muted)", fontSize: 13, letterSpacing: 2 }}>PONTUAÇÃO {r.total}/100</span></div>
          <p className="nr-lead">{level.text}</p>
          {n > 0 && (
            <div className="nr-card">
              <p className="nr-eyebrow" style={{ marginBottom: 12 }}>COMEÇA POR AQUI</p>
              <h2 className="nr-q-title" style={{ marginBottom: 12 }}>{worst.name}.</h2>
              <p style={{ margin: "0 0 22px", color: "var(--soft)", lineHeight: 1.65 }}>{advice(worst, r.scores[worst.key] ?? 0)}</p>
              {r.guide_url && <p style={{ margin: "0 0 18px", color: "var(--gold)", fontSize: 14, lineHeight: 1.55 }}>O guia «Os 7 Erros do Freelancer» é teu, com o passo a passo para cada pecado. Carrega em baixo e recebes já no WhatsApp.</p>}
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {wa && <a className="nr-cta" href={wa}><span>RECEBER O GUIA NO WHATSAPP</span><span className="arw">→</span></a>}
                {r.guide_url ? <a className="nr-ghost" href={r.guide_url} target="_blank" rel="noopener noreferrer"><span>LER JÁ O GUIA COM A CORREÇÃO</span><span>↓</span></a>
                  : !wa && r.guide_link && <a className="nr-cta" href={r.guide_link}><span>QUERO O GUIA COM A CORREÇÃO</span><span className="arw">→</span></a>}
                {meet && <a className="nr-ghost" id="reuniao" href={meet}><span>CONVERSA DE DIAGNÓSTICO · 30 MIN</span><span>→</span></a>}
              </div>
            </div>
          )}
          {n === 0 && wa && (
            <div className="nr-card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <p style={{ margin: 0, color: "var(--soft)", lineHeight: 1.6 }}>Para manteres assim, o guia «Os 7 Erros do Freelancer» é teu.</p>
              <a className="nr-cta" href={wa}><span>RECEBER O GUIA NO WHATSAPP</span><span className="arw">→</span></a>
            </div>
          )}
        </div>
      </section>
      <NoirList l={list} ok={committed.map((c) => !c)} />
      {l.about && <NoirAbout a={l.about} />}
    </NoirShell>
  );
}
