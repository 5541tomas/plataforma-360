import { Fragment } from "react";
import type { Landing } from "@/lib/landing";
import { R } from "./Noir";

/** Design "executivo" para donos de PME: mais editorial, com páginas claras como o interior do ebook */
const CSS = `
.ex-hero{position:relative;padding-top:20px;padding-bottom:90px;background:radial-gradient(ellipse 70% 60% at 85% 20%,rgba(201,165,92,.14),rgba(8,8,8,0) 70%),linear-gradient(#080808,#0b0b0b);overflow:hidden}
.ex-hero:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:64px 64px;mask-image:linear-gradient(to bottom,#000 0%,transparent 85%);pointer-events:none}
.ex-grid{position:relative;display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);grid-template-areas:"top cover" "form cover";column-gap:64px;align-items:start}
.ex-top{grid-area:top;padding-top:30px}.ex-form{grid-area:form}.ex-cover{grid-area:cover;position:sticky;top:30px;padding-top:40px}
.ex-h1{margin:0;font-weight:900;font-size:clamp(1.9rem,4vw,3.6rem);line-height:1;letter-spacing:-.035em;color:#fff;text-wrap:balance}
.ex-h1.long{font-size:clamp(1.7rem,3.3vw,3rem)}
.ex-h1 em{display:block;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:800;letter-spacing:-.01em;color:var(--gold)}
.ex-hero .nr-card{margin-top:34px;max-width:none}
.ex-book{position:relative;max-width:420px;margin:0 auto;transform:perspective(1600px) rotateY(-12deg) rotateX(3deg);transition:transform .5s ease}
.ex-css-cover{aspect-ratio:1/1.414;display:flex;flex-direction:column;justify-content:space-between;padding:34px 30px;background:linear-gradient(160deg,#141414,#080808 60%,#1a1407);border:1px solid #3a3022;box-shadow:0 40px 80px rgba(0,0,0,.7)}
.ex-css-cover .k{font-size:11px;letter-spacing:3px;color:var(--gold);font-weight:700}
.ex-css-cover .t{font-weight:900;font-size:clamp(1.6rem,3.4vw,2.6rem);line-height:.95;color:#fff;letter-spacing:-.02em;text-transform:uppercase}
.ex-css-cover .t em{display:block;margin-top:6px;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:800;color:var(--gold);text-transform:none;letter-spacing:0}
.ex-css-cover .a{font-size:11px;letter-spacing:3px;color:#9a9a9a;font-weight:600}
.ex-book:hover{transform:perspective(1600px) rotateY(-3deg)}
.ex-book img{display:block;width:100%;height:auto;box-shadow:-2px 0 0 #3a3022,0 40px 80px rgba(0,0,0,.7),0 0 0 1px rgba(201,165,92,.25)}
.ex-book:after{content:"";position:absolute;top:2%;right:-10px;width:10px;height:96%;background:repeating-linear-gradient(90deg,#e9e3d5 0 1px,#cfc8b8 1px 2px);transform:skewY(-10deg);transform-origin:left}
.ex-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:34px auto 0;max-width:420px;border-top:1px solid #2a2a2a}
.ex-stats div{padding:16px 10px 0;border-left:1px solid #2a2a2a}.ex-stats div:first-child{border-left:0;padding-left:0}
.ex-stats b{display:block;font-family:var(--nr-serif),Georgia,serif;font-size:2.4rem;line-height:1;color:var(--gold)}
.ex-stats span{display:block;margin-top:8px;font-size:10.5px;letter-spacing:2px;color:#9a9a9a;text-transform:uppercase;font-weight:600;line-height:1.4}
.ex-light{background:#F4F1EA;color:#1a1a1a}
.ex-light .nr-eyebrow{color:#9a7a3c}
.ex-light .nr-b{color:#111}.ex-light .nr-em{color:#a8843f}
.ex-sec{padding-top:110px;padding-bottom:110px}
.ex-h2{margin:14px 0 0;font-weight:900;font-size:clamp(1.8rem,3.6vw,3.1rem);line-height:1.05;letter-spacing:-.03em;color:inherit}
.ex-h2 em{font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:800;letter-spacing:-.01em;color:#a8843f}
.ex-dark .ex-h2 em{color:var(--gold)}
.ex-intro{margin:18px 0 0;max-width:640px;font-size:1.05rem;line-height:1.7;color:#555}
.ex-stages{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:46px}
.ex-stage{background:#fff;border-top:3px solid #d9cfb9;padding:26px 24px;position:relative}
.ex-stage.hl{border-top-color:var(--gold);box-shadow:0 18px 40px rgba(60,45,10,.12)}
.ex-stage h3{margin:0 0 16px;font-family:var(--nr-serif),Georgia,serif;font-size:1.45rem;color:#111}
.ex-stage .tag{position:absolute;top:-13px;right:18px;background:var(--gold);color:#080808;font-size:10px;font-weight:800;letter-spacing:2px;padding:5px 10px;text-transform:uppercase}
.ex-stage dl{margin:0}.ex-stage dt{font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:#9a7a3c;font-weight:700;margin-top:14px}
.ex-stage dd{margin:4px 0 0;font-size:.98rem;color:#222;line-height:1.5}
.ex-errors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:18px;margin-top:46px}
.ex-err{background:#fff;padding:28px 26px;border-left:3px solid var(--gold);display:flex;flex-direction:column;gap:10px}
.ex-err .n{font-family:var(--nr-serif),Georgia,serif;font-size:2.6rem;line-height:1;color:#a8843f;font-weight:800}
.ex-err h3{margin:0;font-size:1.15rem;line-height:1.3;color:#111;font-weight:700}
.ex-err p{margin:0;color:#555;line-height:1.6;font-size:.97rem}
.ex-err.cta{background:#111;border-left-color:#111;justify-content:space-between}
.ex-err.cta h3{color:#fff;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-size:1.5rem}
.ex-dark{background:#0b0b0b;color:#fff;border-top:1px solid #1c1c1c;border-bottom:1px solid #1c1c1c}
.ex-nums{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:28px;align-items:center;margin-top:46px;max-width:900px}
.ex-num b{display:block;font-weight:900;font-size:clamp(4rem,12vw,8rem);line-height:.9;letter-spacing:-.05em}
.ex-num span{display:block;margin-top:10px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#9a9a9a;font-weight:600}
.ex-num.after b{color:var(--gold)}
.ex-arrow{font-size:2.6rem;color:#555}
.ex-delta{display:inline-block;margin-top:26px;padding:8px 14px;border:1px solid var(--gold);color:var(--gold);font-weight:800;letter-spacing:2px;font-size:12px;text-transform:uppercase}
.ex-table{width:100%;max-width:900px;border-collapse:collapse;margin-top:34px;font-size:.95rem}
.ex-table th{text-align:left;font-size:10.5px;letter-spacing:2px;text-transform:uppercase;color:#9a9a9a;font-weight:600;padding:0 0 10px;border-bottom:1px solid #333}
.ex-table td{padding:12px 0;border-bottom:1px solid #222;color:#ddd}.ex-table td:not(:first-child),.ex-table th:not(:first-child){text-align:right}
.ex-table tr:last-child td{color:var(--gold);font-weight:700}
.ex-proof{padding-top:70px;padding-bottom:70px}
.ex-proof .nr-proof{margin-top:0;max-width:none}
.ex-proof .nr-t p{color:#1a1a1a}.ex-proof .nr-t span{color:#8a7a5a}.ex-proof .nr-proof-count{color:#777}
@media (max-width:860px){
  .ex-grid{grid-template-columns:minmax(0,1fr);grid-template-areas:"top" "cover" "form"}
  .ex-cover{position:static;padding-top:26px}
  .ex-hero{padding-top:4px}.ex-top{padding-top:8px}
  .ex-book{max-width:190px;transform:none}.ex-book:after{display:none}
  .ex-stats{max-width:none}
  .ex-stages{grid-template-columns:minmax(0,1fr);gap:26px}
  .ex-sec{padding-top:80px;padding-bottom:80px}
  .ex-nums{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px}.ex-arrow{display:none}
}
@media (prefers-reduced-motion:reduce){.ex-book{transition:none}}
`;

export function ExecStyles() { return <style dangerouslySetInnerHTML={{ __html: CSS }} />; }

export function ExecHero({ h, x, form, proof }: { h: Landing["hero"]; x: NonNullable<Landing["exec"]>; form: React.ReactNode; proof?: React.ReactNode }) {
  return (
    <section className="ex-hero nr-pad"><div className="nr-wrap ex-grid">
      <div className="ex-top">
        {h.badge && <p className="nr-badge">{h.badge}</p>}
        <p className="nr-eyebrow nr-kicker">{h.eyebrow}</p>
        <h1 className={`ex-h1 ${(h.lines.join(" ") + h.accent).length > 34 ? "long" : ""}`}>{h.lines.map((l, i) => <Fragment key={i}>{l}{i < h.lines.length - 1 ? " " : ""}</Fragment>)}<em>{h.accent}</em></h1>
        <p className="nr-lead"><R t={h.lead} /></p>
        {h.bullets?.length ? <ul className="nr-bullets">{h.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : null}
      </div>
      <div className="ex-cover">
        <div className="ex-book">{x.cover ? <img src={x.cover} alt="Capa do guia" /> : <div className="ex-css-cover" role="img" aria-label="Capa do guia"><span className="k">{x.coverText?.[0]}</span><span className="t">{x.coverText?.[1]}<em>{x.coverText?.[2]}</em></span><span className="a">THOMAS FARIA</span></div>}</div>
        <div className="ex-stats">{x.stats.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
      </div>
      <div className="ex-form">{form}{proof}</div>
    </div></section>
  );
}

export function ExecStages({ s }: { s: NonNullable<NonNullable<Landing["exec"]>["stages"]> }) {
  return (
    <section className="ex-light ex-sec nr-pad"><div className="nr-wrap">
      <p className="nr-eyebrow">{s.eyebrow}</p>
      <h2 className="ex-h2">{s.title} <em>{s.accent}</em></h2>
      {s.intro && <p className="ex-intro"><R t={s.intro} /></p>}
      <div className="ex-stages">{s.cols.map((c) => (
        <div key={c.name} className={`ex-stage ${c.tag ? "hl" : ""}`}>{c.tag && <span className="tag">{c.tag}</span>}
          <h3>{c.name}</h3><dl>{c.rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl></div>
      ))}</div>
    </div></section>
  );
}

export function ExecErrors({ l, href, cta }: { l: NonNullable<Landing["list"]>; href: string; cta: string }) {
  return (
    <section className="ex-light ex-sec nr-pad" style={{ paddingTop: 0 }}><div className="nr-wrap">
      <p className="nr-eyebrow">OS 7 ERROS</p>
      <h2 className="ex-h2">{l.title.charAt(0) + l.title.slice(1).toLowerCase()} <em>{l.accent}</em></h2>
      {l.intro && <p className="ex-intro">{l.intro}</p>}
      <div className="ex-errors">
        {l.items.map((it, i) => <article key={i} className="ex-err"><span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{it.t}</h3><p>{it.d}</p></article>)}
        <a className="ex-err cta" href={href} style={{ textDecoration: "none" }}><span className="nr-eyebrow">QUANTOS SÃO TEUS?</span><h3>O guia mostra como corrigir cada um, com a tua equipa.</h3><span className="nr-cta" style={{ minHeight: 52 }}><span>{cta}</span><span className="arw">→</span></span></a>
      </div>
    </div></section>
  );
}

export function ExecNumbers({ n }: { n: NonNullable<NonNullable<Landing["exec"]>["numbers"]> }) {
  return (
    <section className="ex-dark ex-sec nr-pad"><div className="nr-wrap">
      <p className="nr-eyebrow">{n.eyebrow}</p>
      <h2 className="ex-h2">{n.title} <em>{n.accent}</em></h2>
      <div className="ex-nums">
        <div className="ex-num"><b>{n.before[0]}</b><span>{n.before[1]}</span></div>
        <span className="ex-arrow" aria-hidden="true">→</span>
        <div className="ex-num after"><b>{n.after[0]}</b><span>{n.after[1]}</span></div>
      </div>
      <span className="ex-delta">{n.delta}</span>
      {n.rows && <table className="ex-table"><thead><tr>{(n.cols ?? ["Etapa", "Hoje", "+5 pontos"]).map((c, i) => <th key={i}>{c}</th>)}</tr></thead><tbody>{n.rows.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table>}
      <p className="ex-intro" style={{ color: "#bdbdbd" }}><R t={n.text} /></p>
    </div></section>
  );
}

export function ExecProof({ children }: { children: React.ReactNode }) {
  return <section className="ex-light ex-proof nr-pad"><div className="nr-wrap">{children}</div></section>;
}
