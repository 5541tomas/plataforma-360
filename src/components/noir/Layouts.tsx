import { Fragment } from "react";
import type { Landing } from "@/lib/landing";
import { NoirBook, R } from "./Noir";
import { ExecNumbers, ExecStages, ExecStyles } from "./Exec";

/**
 * Três designs alternativos para as variantes (mesma marca: Poppins, Playfair, dourado, fotos do Thomas):
 *  - editorial: claro, tipo revista, título em serifa e formulário num cartão branco
 *  - focus: um ecrã só, tudo centrado e o formulário logo no topo (tráfego de telemóvel)
 *  - personal: o Thomas em primeiro plano, tom de carta pessoal, tons quentes
 */
export type LayoutProps = { l: Landing; title: string; form: React.ReactNode; proof: React.ReactNode; anchor: string; isQuiz: boolean };

const CSS = `
/* ---------- EDITORIAL (claro) ---------- */
.nr.ed{--bg:#F6F2EA;--panel:#FFFFFF;--line:#E3DACA;--gold:#A8843F;--gold2:#8B6C30;--txt:#1A1A1A;--soft:#3B3B3B;--muted:#7A7264;--dim:#A49C8E}
.nr.ed .nr-logo{color:#111}.nr.ed .nr-ed{color:#8B8271}
.nr.ed .nr-b{color:#111}.nr.ed .nr-em{color:var(--gold)}
.nr.ed .nr-card{background:#fff;border:1px solid var(--line);box-shadow:0 30px 70px rgba(60,45,10,.12);backdrop-filter:none}
.nr.ed .nr-field{color:#8B8271}
.nr.ed .nr-field input,.nr.ed .nr-field select{color:#111;border-bottom-color:#CFC6B4}
.nr.ed .nr-field input::placeholder{color:#B5AD9F}
.nr.ed .nr-check{color:#6B6458}
.nr.ed .nr-cta{background:#111;color:#fff !important}
.nr.ed .nr-cta .arw{color:var(--gold2)}
.nr.ed .nr-cta:hover{background:var(--gold);color:#fff !important}
.nr.ed .nr-cta[aria-disabled=true],.nr.ed .nr-cta:disabled{background:#ECE6DA;color:#9C9486 !important}
.nr.ed .nr-hint{color:var(--gold)}.nr.ed .nr-note{color:#8B8271}.nr.ed .nr-err{color:#B3261E}
.nr.ed .nr-q-title{color:#111}.nr.ed .nr-q-bar{background:#ECE6DA}
.nr.ed .nr-opt{border-color:#DDD4C2;color:#2B2B2B}.nr.ed .nr-opt:hover{background:#FBF8F2}
.nr.ed .peer:checked+.nr-opt,.nr.ed .nr-opt[aria-checked=true]{background:rgba(168,132,63,.12);color:#111}
.nr.ed .nr-back{color:#8B8271}.nr.ed .nr-back:hover{color:#111}
.nr.ed .nr-stats b{color:#111}
.nr.ed .nr-t p{color:#1A1A1A}.nr.ed .nr-t span{color:#8A6F38}.nr.ed .nr-t{background:#fff}.nr.ed .nr-proof-count{color:#7A7264}
.nr.ed .nr-sticky{background:rgba(246,242,234,.94);border-top-color:var(--line)}
.nr.ed .nr-foot{border-top-color:var(--line);color:#8B8271}
.nr.ed .nr-badge{background:#111;color:#fff}
.ed-hero{padding-top:30px;padding-bottom:110px;border-bottom:1px solid var(--line)}
.ed-mast{display:flex;justify-content:space-between;gap:16px;padding:14px 0;border-top:3px double #1A1A1A;border-bottom:1px solid #1A1A1A;font-size:11px;letter-spacing:3px;text-transform:uppercase;font-weight:600;color:#1A1A1A}
.ed-grid{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:72px;align-items:start;margin-top:56px}
.ed-kick{margin:0 0 22px;font-size:12px;letter-spacing:4px;text-transform:uppercase;font-weight:600;color:var(--gold)}
.ed-h1{margin:0;font-family:var(--nr-serif),Georgia,serif;font-weight:800;font-size:clamp(2rem,4vw,3.6rem);line-height:1.05;letter-spacing:-.02em;color:#111;text-wrap:balance}
.ed-h1 em{display:block;font-style:italic;color:var(--gold)}
.ed-lead{margin:22px 0 0;font-size:clamp(1rem,1.4vw,1.2rem);line-height:1.65;color:#3B3B3B;max-width:600px}
.ed-lead:first-letter{font-family:var(--nr-serif),Georgia,serif;float:left;font-size:3.4em;line-height:.85;padding:6px 10px 0 0;color:#111;font-weight:800}
.ed-points{list-style:none;margin:34px 0 0;padding:0;max-width:600px;border-top:1px solid var(--line)}
.ed-points li{display:flex;gap:18px;padding:14px 0;border-bottom:1px solid var(--line);font-size:1.02rem;color:#222;font-weight:500}
.ed-points li span{font-family:var(--nr-serif),Georgia,serif;font-style:italic;color:var(--gold);font-weight:800;min-width:26px}
.ed-side .nr-card{margin-top:0;max-width:none}
.ed-cover{display:flex;gap:22px;align-items:center;margin-top:30px;padding:20px;background:#fff;border:1px solid var(--line)}
.ed-cover img{width:92px;height:auto;box-shadow:0 12px 26px rgba(0,0,0,.18);flex:none}
.ed-cover .nr-book-wrap{padding:0;flex:none}.ed-cover .nr-book .sh,.fc-trust .nr-book .sh{display:none}.ed-cover .nr-book{width:92px;height:128px;animation:none;transform:rotateY(-14deg)}.ed-cover .nr-book .fr{padding:10px 8px !important}.ed-cover .nr-book .t{font-size:13px}.ed-cover .nr-book .k,.ed-cover .nr-book .a{font-size:6px;letter-spacing:1px}
.ed-cover p{margin:0;font-size:.95rem;line-height:1.55;color:#3B3B3B}
.ed-cover b{display:block;font-family:var(--nr-serif),Georgia,serif;font-size:1.15rem;color:#111;margin-bottom:4px}
.ed-sec{padding-top:120px;padding-bottom:120px}
.ed-h2{margin:0;font-family:var(--nr-serif),Georgia,serif;font-weight:800;font-size:clamp(1.9rem,3.8vw,3.3rem);line-height:1.05;letter-spacing:-.01em;color:#111}
.ed-h2 em{font-style:italic;color:var(--gold)}
.ed-index{margin-top:50px;columns:2 420px;column-gap:72px}
.ed-item{break-inside:avoid;display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 18px;padding:26px 0;border-top:1px solid #1A1A1A}
.ed-item .n{grid-row:span 2;font-family:var(--nr-serif),Georgia,serif;font-size:2.6rem;line-height:1;font-weight:800;color:var(--gold)}
.ed-item h3{margin:0;font-size:1.15rem;line-height:1.35;color:#111;font-weight:700}
.ed-item p{margin:0;font-size:.98rem;line-height:1.6;color:#5B5548}
.ed-intro{margin:18px 0 0;max-width:640px;font-size:1.05rem;line-height:1.7;color:#5B5548}
.ed-deliv{background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.ed-deliv .nr-wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:start}
.ed-deliv ul{list-style:none;margin:30px 0 0;padding:0}
.ed-deliv li{padding:14px 0;border-bottom:1px solid var(--line);font-size:1.05rem;color:#222}
.ed-deliv li:before{content:"✓";color:var(--gold);font-weight:800;margin-right:14px}
.ed-pages{display:flex;gap:14px;justify-content:center}
.ed-pages img{width:31%;box-shadow:0 18px 40px rgba(0,0,0,.16);border:1px solid var(--line)}
.ed-about .nr-wrap{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:64px;align-items:start}
.ed-about figure{margin:0}
.ed-about img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:50% 18%}
.ed-about figcaption{margin-top:10px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8B8271}
.ed-about p{font-size:1.08rem;line-height:1.8;color:#3B3B3B;margin:0 0 18px}
.ed-quote{margin:26px 0 0;padding-left:22px;border-left:3px solid var(--gold);font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:700;font-size:clamp(1.4rem,2.6vw,2rem);line-height:1.25;color:#111}
.ed-final{text-align:center;border-top:1px solid var(--line)}
.ed-final .ed-h2{max-width:900px;margin:0 auto}
.ed-final p{max-width:600px;margin:22px auto 34px;color:#5B5548;font-size:1.08rem;line-height:1.7}
.ed-btn{display:inline-flex;gap:18px;align-items:center;justify-content:center;min-height:62px;padding:0 34px;background:#111;color:#fff !important;font-weight:800;font-size:14px;letter-spacing:2px;text-decoration:none}
.ed-btn:hover{background:var(--gold)}
.nr.ed .ex-dark{border-color:#111}
.nr.ed .ex-dark .nr-b{color:#fff}.nr.ed .ex-dark .nr-em{color:#E6C47E}
.nr.ed .ex-h2{font-family:var(--nr-serif),Georgia,serif;font-weight:800;letter-spacing:-.01em}
.ed-about p.ed-kick{font-size:12px;line-height:1.4;color:var(--gold);margin:0 0 22px}
@media (max-width:900px){
  .ed-grid,.ed-deliv .nr-wrap,.ed-about .nr-wrap{grid-template-columns:minmax(0,1fr);gap:40px}
  .ed-grid{margin-top:34px}
  .ed-mast span:last-child{display:none}
  .ed-sec{padding-top:80px;padding-bottom:80px}
  .ed-hero{padding-bottom:70px;padding-top:6px}
  .ed-mast{padding:10px 0;font-size:10px}.ed-kick{margin-bottom:12px}.ed-lead:first-letter{font-size:2.8em}
  .ed-about img{aspect-ratio:1/1}
}

/* ---------- FOCUS (um ecrã) ---------- */
.fc{position:relative;margin-top:-80px;padding-top:90px;padding-bottom:70px;background:radial-gradient(ellipse 60% 45% at 50% 0%,rgba(201,165,92,.22),rgba(8,8,8,0) 70%)}
.fc-in{max-width:640px;margin:0 auto;text-align:center}
.fc .nr-badge{margin-bottom:18px}
.fc-h1{margin:6px 0 0;font-weight:900;font-size:clamp(2rem,4.4vw,3.2rem);line-height:1;letter-spacing:-.035em;color:#fff;text-wrap:balance}
.fc-h1 em{display:block;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:800;letter-spacing:-.01em;color:var(--gold)}
.fc-lead{margin:20px auto 0;max-width:520px;font-size:1.05rem;line-height:1.6;color:var(--soft)}
.fc-ticks{list-style:none;margin:22px auto 0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:8px 10px;max-width:600px}
.fc-ticks li{padding:8px 14px;border:1px solid #333;font-size:.86rem;color:#E8E8E8;font-weight:500}
.fc-ticks li:before{content:"✓ ";color:var(--gold);font-weight:800}
.fc .nr-card{margin:30px auto 0;text-align:left;border-top:3px solid var(--gold);max-width:560px;box-shadow:0 40px 90px rgba(0,0,0,.6)}
.fc-trust{display:flex;justify-content:center;align-items:center;gap:26px;margin:34px auto 0;max-width:600px;text-align:left;padding:20px 24px;border:1px solid var(--line);background:rgba(255,255,255,.02)}
.fc-trust img{width:64px;height:auto;box-shadow:0 10px 24px rgba(0,0,0,.6);flex:none}
.fc-trust .nr-book-wrap{padding:0;flex:none}.fc-trust .nr-book{width:84px;height:117px;animation:none;transform:rotateY(-12deg);box-shadow:0 14px 30px rgba(0,0,0,.6)}
.fc-trust .nr-book .fr{padding:10px 8px !important}.fc-trust .nr-book .t{font-size:12px}.fc-trust .nr-book .k,.fc-trust .nr-book .a{font-size:5.5px;letter-spacing:1px}
.fc-stats{display:grid;grid-template-columns:repeat(3,auto);gap:10px 26px}
.fc-stats b{display:block;font-family:var(--nr-serif),Georgia,serif;font-size:1.7rem;color:var(--gold);line-height:1}
.fc-stats span{display:block;margin-top:6px;max-width:120px;line-height:1.35;font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:var(--muted);font-weight:600}
.fc-more{padding-bottom:90px}
.fc-more .in{max-width:640px;margin:0 auto}
.fc-acc{border:1px solid var(--line);background:#0E0E0E}
.fc-acc summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;gap:12px;padding:20px 22px;font-weight:700;font-size:.95rem;letter-spacing:1.5px;text-transform:uppercase;color:#fff}
.fc-acc summary::-webkit-details-marker{display:none}
.fc-acc summary:after{content:"+";color:var(--gold);font-size:1.4rem;line-height:1}
.fc-acc[open] summary:after{content:"−"}
.fc-acc ol{margin:0;padding:0 22px 14px;list-style:none;counter-reset:e}
.fc-acc li{counter-increment:e;display:flex;gap:14px;padding:12px 0;border-top:1px solid #1E1E1E;color:var(--soft);font-size:.96rem;line-height:1.5}
.fc-acc li:before{content:counter(e,decimal-leading-zero);color:var(--gold);font-weight:800}
.fc-me{display:flex;gap:18px;align-items:center;margin-top:18px;padding:20px 22px;border:1px solid var(--line)}
.fc-me img{width:64px;height:64px;border-radius:50%;object-fit:cover;object-position:50% 20%;flex:none;border:2px solid var(--gold)}
.fc-me p{margin:0;font-size:.95rem;line-height:1.55;color:var(--soft)}
.fc-me b{color:#fff}
/* ---------- Curta (menos texto) ---------- */
.st{padding-top:36px;padding-bottom:64px}
.st-in{max-width:1100px;margin:0 auto;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:64px;align-items:start}
.st-h1{margin:10px 0 0;font-weight:900;font-size:clamp(2.1rem,4.4vw,3.5rem);line-height:1;letter-spacing:-.035em;color:#fff;text-wrap:balance}
.st-h1 em{display:block;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:800;letter-spacing:-.01em;color:var(--gold)}
.st-lead{margin:18px 0 0;max-width:470px;font-size:1.08rem;line-height:1.55;color:var(--soft)}
.st .nr-card{margin:26px 0 0;border-top:3px solid var(--gold);max-width:520px}
.st-by{display:flex;align-items:center;gap:12px;margin-top:18px;color:var(--muted);font-size:.86rem}
.st-by img{width:38px;height:38px;border-radius:50%;object-fit:cover;object-position:50% 20%;border:1.5px solid var(--gold)}
.st-by b{color:#fff;font-weight:600}
.st{background:radial-gradient(ellipse 60% 50% at 78% 22%,rgba(201,165,92,.14),transparent 70%)}
.st-cv{display:flex;justify-content:center;position:sticky;top:40px;padding-top:30px}
.st-cv .nr-book-wrap{filter:drop-shadow(0 0 60px rgba(201,165,92,.18))}
.st-proof{max-width:1100px;margin:56px auto 0;padding-top:40px;border-top:1px solid var(--line)}
.st-proof .nr-proof{margin:0;max-width:none}.st-proof .nr-proof-list{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))}.st-proof .nr-proof-list>.nr-t:last-child:nth-child(odd){grid-column:auto}
.st-by{padding:12px 14px;border:1px solid var(--line);background:rgba(255,255,255,.02);max-width:520px}
.st-cv .nr-book-wrap{padding:0}.st-cv img{width:100%;max-width:360px;box-shadow:0 40px 90px rgba(0,0,0,.65)}
@media (max-width:760px){.st{padding-top:18px}.st-in{grid-template-columns:minmax(0,1fr);gap:0}.st-cv{display:none}.st-h1{font-size:clamp(1.95rem,8.6vw,2.6rem)}.st-lead{font-size:1rem;margin-top:12px}.st .nr-card{margin-top:20px}}
@media (max-width:760px){.fc-trust{flex-direction:column;text-align:center;padding:18px}.fc-stats{justify-content:center;grid-template-columns:repeat(3,1fr);gap:8px}.fc-stats span{max-width:none}.fc-ticks{display:none}.fc-lead{font-size:.98rem;margin-top:14px}.fc-h1{font-size:clamp(1.9rem,8.4vw,2.6rem)}.fc .nr-card{margin-top:22px}}

/* ---------- PERSONAL (o Thomas em primeiro plano) ---------- */
.nr.ps{--bg:#12100D;--panel:#1A1712;--line:#2E2920;--txt:#EDE6DA;--soft:#D3CBBE;--muted:#958C7C}
.ps-hero{position:relative}
.ps-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);min-height:calc(100vh - 80px)}
.ps-photo{position:relative;min-height:560px}
.ps-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 18%}
.ps-photo:after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(18,16,13,.85) 0%,rgba(18,16,13,0) 40%),linear-gradient(to left,#12100D 0%,rgba(18,16,13,0) 18%)}
.ps-cap{position:absolute;left:28px;bottom:26px;z-index:2}
.ps-cap b{display:block;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-size:1.6rem;color:#fff}
.ps-cap span{font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:var(--gold);font-weight:600}
.ps-copy{display:flex;flex-direction:column;justify-content:center;padding-top:40px;padding-bottom:80px;max-width:680px}
.ps-hi{margin:0 0 16px;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-size:clamp(1.5rem,2.6vw,2rem);color:var(--gold);font-weight:700}
.ps-h1{margin:0;font-family:var(--nr-serif),Georgia,serif;font-weight:800;font-size:clamp(1.85rem,3.4vw,3rem);line-height:1.08;letter-spacing:-.01em;color:#fff;text-wrap:balance}
.ps-h1 em{font-style:italic;color:var(--gold)}
.ps-lead{margin:24px 0 0;font-size:1.1rem;line-height:1.7;color:var(--soft)}
.ps .nr-card{margin-top:32px;max-width:none;background:var(--panel);border-color:var(--line);border-radius:4px}
.ps .nr-cta{border-radius:2px}
.ps-proof{padding-top:70px;padding-bottom:30px}
.ps-proof .nr-proof{margin:0 auto;max-width:1100px}
.ps-letter{padding-top:110px;padding-bottom:110px}
.ps-paper{max-width:760px;margin:0 auto;background:#F4EEE2;color:#2A241B;padding:clamp(32px,6vw,70px);box-shadow:0 40px 90px rgba(0,0,0,.55);position:relative}
.ps-paper:before{content:"";position:absolute;inset:10px;border:1px solid rgba(168,132,63,.35);pointer-events:none}
.ps-paper .nr-eyebrow{color:#9A7A3C}
.ps-paper h2{margin:14px 0 26px;font-family:var(--nr-serif),Georgia,serif;font-weight:800;font-size:clamp(1.9rem,4vw,2.8rem);line-height:1.1;color:#1A150E}
.ps-paper p{margin:0 0 18px;font-size:1.08rem;line-height:1.8;color:#3A3227}
.ps-paper .nr-b{color:#1A150E}.ps-paper .nr-em{color:#9A7A3C}
.ps-sign{margin-top:26px;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-size:1.8rem;color:#1A150E}
.ps-sign small{display:block;font-family:var(--nr-sans),sans-serif;font-style:normal;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8A7A5A;margin-top:4px}
.ps-q{margin:28px 0 0;font-family:var(--nr-serif),Georgia,serif;font-style:italic;font-weight:700;font-size:clamp(1.3rem,2.4vw,1.7rem);line-height:1.3;color:#9A7A3C}
.ps-check{padding-bottom:110px}
.ps-check .in{max-width:860px;margin:0 auto}
.ps-h2{margin:0;font-family:var(--nr-serif),Georgia,serif;font-weight:800;font-size:clamp(1.8rem,3.4vw,2.8rem);line-height:1.08;color:#fff}
.ps-h2 em{font-style:italic;color:var(--gold)}
.ps-rows{margin-top:36px;display:flex;flex-direction:column;gap:12px}
.ps-row{display:flex;gap:18px;align-items:flex-start;padding:20px 22px;background:var(--panel);border:1px solid var(--line)}
.ps-row:before{content:"";flex:none;width:22px;height:22px;margin-top:2px;border:2px solid var(--gold)}
.ps-row b{display:block;color:#fff;font-size:1.05rem;margin-bottom:4px}
.ps-row span{color:var(--muted);font-size:.96rem;line-height:1.55}
.ps-final{padding-top:30px;padding-bottom:120px}
.ps-final .in{max-width:760px;margin:0 auto;text-align:center}
.ps-final img{width:110px;height:110px;border-radius:50%;object-fit:cover;object-position:50% 18%;border:3px solid var(--gold)}
.ps-final p{margin:18px auto 28px;max-width:520px;font-size:1.08rem;line-height:1.7;color:var(--soft)}
.ps-btn{display:inline-flex;gap:16px;align-items:center;min-height:62px;padding:0 34px;background:var(--gold);color:#12100D !important;font-weight:800;letter-spacing:2px;font-size:14px;text-decoration:none;border-radius:2px}
.ps-btn:hover{background:#fff}
@media (max-width:900px){
  .ps-grid{grid-template-columns:minmax(0,1fr);min-height:0}
  .ps-photo{min-height:240px}
  .ps-hi{font-size:1.3rem;margin-bottom:8px}.ps-lead{font-size:1rem;margin-top:16px}
  .ps-cap{display:none}
  .ps-photo:after{background:linear-gradient(to top,#12100D 0%,rgba(18,16,13,0) 50%)}
  .ps-copy{margin-top:-20px;position:relative;z-index:2;padding-top:0}
  .ps-letter{padding-top:70px;padding-bottom:80px}
}
`;

export function LayoutStyles() { return <><ExecStyles /><style dangerouslySetInnerHTML={{ __html: CSS }} /></>; }

const firstName = (l: Landing) => { const f = l.about?.first ?? l.brand.split(" ")[0]; return f.charAt(0) + f.slice(1).toLowerCase(); };
const points = (l: Landing) => l.hero.bullets?.length ? l.hero.bullets : (l.list?.items ?? []).slice(0, 3).map((i) => i.t);
const Lines = ({ lines }: { lines: string[] }) => <>{lines.map((x, i) => <Fragment key={i}>{x}{i < lines.length - 1 ? " " : ""}</Fragment>)}</>;
/** Frases de título em maiúsculas ficam melhor em serifa com maiúscula só no início */
const KEEP = /^(PME|PT|IRS|IVA|CRM|TVDE|€.*|\d.*)$/;
const soft = (s: string) => /[a-zà-ú]/.test(s) ? s : s.split(" ").map((w) => KEEP.test(w.replace(/[«».,!?:]/g, "")) ? w : w.toLowerCase()).join(" ");
/** As linhas do título viram uma frase: maiúscula só no início (e nas siglas) */
const sentence = (lines: string[]) => { const t = soft(lines.join(" ")); const i = t.search(/[a-zà-ú]/i); return i < 0 ? t : t.slice(0, i) + t.charAt(i).toUpperCase() + t.slice(i + 1); };
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function Cover({ l, title, size }: { l: Landing; title: string; size?: number }) {
  return l.exec?.cover ? <img src={l.exec.cover} alt="Capa do guia" style={size ? { width: size } : undefined} /> : <NoirBook title={title} author={l.brand} />;
}

/* ============================== EDITORIAL ============================== */
export function EditorialPage({ l, title, form, proof, anchor, isQuiz }: LayoutProps) {
  const h = l.hero, cta = l.final?.cta ?? h.cta ?? "QUERO O GUIA";
  const stats = l.exec?.stats;
  return (
    <>
      <section className="ed-hero nr-pad"><div className="nr-wrap">
        <div className="ed-mast"><span>N.º 01 · {h.badge ?? (isQuiz ? "Diagnóstico" : "Guia gratuito")}</span><span>{(() => { const d = new Date(); return `Edição de ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; })()}</span></div>
        <div className="ed-grid">
          <div>
            <p className="ed-kick">{h.eyebrow}</p>
            <h1 className="ed-h1">{sentence(h.lines)} <em>{h.accent}</em></h1>
            <p className="ed-lead"><R t={h.lead} /></p>
            <ul className="ed-points">{points(l).map((p, i) => <li key={i}><span>{["i.", "ii.", "iii.", "iv."][i] ?? `${i + 1}.`}</span>{p}</li>)}</ul>
          </div>
          <div className="ed-side">
            {form}
            {!isQuiz && <div className="ed-cover"><Cover l={l} title={title} /><p><b>{title}</b>{stats ? stats.map(([n, t]) => `${n} ${t}`).join(" · ") : "Um guia curto e prático, para ler num café e aplicar no mesmo dia."}</p></div>}
          </div>
        </div>
        {proof && <div style={{ marginTop: 50 }}>{proof}</div>}
      </div></section>
      {l.exec?.stages && <ExecStages s={l.exec.stages} />}
      {l.list && (
        <section className="ed-sec nr-pad" style={l.exec?.stages ? { paddingTop: 0 } : undefined}><div className="nr-wrap">
          <p className="ed-kick">Neste guia</p>
          <h2 className="ed-h2">{sentence([l.list.title])} <em>{l.list.accent}</em></h2>
          {l.list.intro && <p className="ed-intro">{l.list.intro}</p>}
          <div className="ed-index">{l.list.items.map((it, i) => <div key={i} className="ed-item"><span className="n">{String(i + 1).padStart(2, "0")}</span><h3>{it.t}</h3><p>{it.d}</p></div>)}</div>
        </div></section>
      )}
      {l.exec?.numbers && <ExecNumbers n={l.exec.numbers} />}
      {l.deliverables && (
        <section className="ed-deliv ed-sec nr-pad"><div className="nr-wrap">
          <div><p className="ed-kick">{l.deliverables.eyebrow}</p><h2 className="ed-h2">{l.deliverables.title} <em>{l.deliverables.accent}</em></h2>
            <ul>{l.deliverables.items.map((x) => <li key={x}>{x}</li>)}</ul></div>
          {l.deliverables.images?.length ? <div className="ed-pages">{l.deliverables.images.map((im) => <img key={im.src} src={im.src} alt={im.alt} />)}</div> : <div className="ed-pages"><Cover l={l} title={title} size={260} /></div>}
        </div></section>
      )}
      {l.about && (
        <section className="ed-about ed-sec nr-pad"><div className="nr-wrap">
          {l.about.photo && <figure><img src={l.about.photo} alt={`${l.about.first} ${l.about.last}`} /><figcaption>{firstName(l)} {l.about.last.replace(/\.$/, "")}</figcaption></figure>}
          <div><p className="ed-kick">{l.about.eyebrow}</p>
            {l.about.paragraphs.map((p, i) => <p key={i}><R t={p} /></p>)}
            {l.about.quote && <p className="ed-quote">{l.about.quote[0]} {l.about.quote[1]}</p>}
          </div>
        </div></section>
      )}
      {l.final && (
        <section className="ed-final ed-sec nr-pad"><div className="nr-wrap">
          <h2 className="ed-h2">{l.final.b_title}</h2>
          <p><b className="nr-b">Ou {l.final.a_title.charAt(0).toLowerCase() + l.final.a_title.slice(1)}</b> {l.final.a_text}</p>
          <a className="ed-btn" href={anchor}><span>{cta}</span><span>→</span></a>
        </div></section>
      )}
    </>
  );
}

/* ============================== FOCUS (um ecrã) ============================== */
export function FocusPage({ l, title, form, proof, isQuiz }: LayoutProps) {
  const h = l.hero, stats = l.exec?.stats;
  return (
    <>
      <section className="fc nr-pad"><div className="fc-in">
        {h.badge && <p className="nr-badge">{h.badge}</p>}
        <p className="nr-eyebrow">{h.eyebrow}</p>
        <h1 className="fc-h1"><Lines lines={h.lines} /><em>{h.accent}</em></h1>
        <p className="fc-lead"><R t={h.lead} /></p>
        {!isQuiz && <ul className="fc-ticks">{points(l).map((p) => <li key={p}>{p}</li>)}</ul>}
        {form}
        {!isQuiz && (
          <div className="fc-trust"><Cover l={l} title={title} size={64} />
            {stats ? <div className="fc-stats">{stats.map(([n, t]) => <div key={t}><b>{n}</b><span>{t}</span></div>)}</div>
              : <p style={{ margin: 0, color: "var(--muted)", fontSize: ".92rem", lineHeight: 1.5 }}><b style={{ color: "#fff" }}>{title}</b><br />PDF prático, chega ao teu WhatsApp e ao teu email.</p>}
          </div>
        )}
        {proof}
      </div></section>
      <section className="fc-more nr-pad"><div className="in">
        {l.list && (
          <details className="fc-acc"><summary>{l.list.title.charAt(0) + l.list.title.slice(1).toLowerCase()} {l.list.accent}</summary>
            <ol>{l.list.items.map((it) => <li key={it.t}><span><b style={{ color: "#fff" }}>{it.t}</b> {it.d}</span></li>)}</ol>
          </details>
        )}
        {l.about && (
          <div className="fc-me">{l.about.photo && <img src={l.about.photo} alt="" />}
            <p><b>{firstName(l)} {l.about.last.replace(/\.$/, "")}.</b> <R t={l.about.paragraphs[1] ?? l.about.paragraphs[0]} /></p>
          </div>
        )}
      </div></section>
    </>
  );
}

/* ============================== PERSONAL ============================== */
export function PersonalPage({ l, title, form, proof, anchor, isQuiz }: LayoutProps) {
  const h = l.hero, name = firstName(l), photo = h.photo ?? l.about?.photo, cta = l.final?.cta ?? h.cta ?? "QUERO O GUIA";
  return (
    <>
      <section className="ps-hero"><div className="ps-grid">
        {photo && <div className="ps-photo"><img src={photo} alt={`${name} ${l.about?.last.replace(/\.$/, "") ?? ""}`} /><div className="ps-cap"><b>{name} {l.about?.last.replace(/\.$/, "")}</b><span>Estratégia &amp; Crescimento</span></div></div>}
        <div className="ps-copy nr-pad">
          <p className="ps-hi">Olá, sou o {name}.</p>
          <p className="nr-eyebrow" style={{ marginBottom: 18 }}>{h.eyebrow}</p>
          <h1 className="ps-h1">{sentence(h.lines)} <em>{h.accent}</em></h1>
          <p className="ps-lead"><R t={h.lead} /></p>
          {form}
        </div>
      </div></section>
      {proof && <section className="ps-proof nr-pad">{proof}</section>}
      {l.about && (
        <section className="ps-letter nr-pad"><div className="ps-paper">
          <p className="nr-eyebrow">{isQuiz ? "Porque criei este diagnóstico" : "Porque escrevi este guia"}</p>
          <h2>{title}</h2>
          {l.about.paragraphs.map((p, i) => <p key={i}><R t={p} /></p>)}
          {l.about.quote && <p className="ps-q">{l.about.quote[0]} {l.about.quote[1]}</p>}
          <p className="ps-sign">{name}<small>{l.brand} · Estratégia &amp; Crescimento</small></p>
        </div></section>
      )}
      {l.list && (
        <section className="ps-check nr-pad"><div className="in">
          <h2 className="ps-h2">Reconheces-te <em>em algum destes?</em></h2>
          <div className="ps-rows">{l.list.items.map((it) => <div key={it.t} className="ps-row"><div><b>{it.t}</b><span>{it.d}</span></div></div>)}</div>
        </div></section>
      )}
      {l.exec?.numbers && <ExecNumbers n={l.exec.numbers} />}
      <section className="ps-final nr-pad" style={l.exec?.numbers ? { paddingTop: 110 } : undefined}><div className="in">
        {l.about?.photo && <img src={l.about.photo} alt="" />}
        <h2 className="ps-h2" style={{ marginTop: 22 }}>{l.final?.b_title ?? "Vamos a isso?"}</h2>
        <p>Leio e respondo pessoalmente a cada mensagem. Se tiveres alguma dúvida, é só responderes no WhatsApp.</p>
        <a className="ps-btn" href={anchor}><span>{cta}</span><span>→</span></a>
      </div></section>
    </>
  );
}

/* ============================== CURTA ============================== */
/** Versão curta: título, uma frase, formulário. A capa só aparece no computador. */
export function ShortPage({ l, title, form, proof }: LayoutProps) {
  const h = l.hero, photo = l.about?.photo ?? h.photo;
  return (
    <section className="st nr-pad"><div className="st-in">
      <div>
        <p className="nr-eyebrow">{h.eyebrow}</p>
        <h1 className="st-h1"><Lines lines={h.lines} /><em>{h.accent}</em></h1>
        <p className="st-lead"><R t={h.lead} /></p>
        {form}
        <div className="st-by">{photo && <img src={photo} alt="" />}<span>Por <b>{firstName(l)} {(l.about?.last ?? "Faria.").replace(/\.$/, "")}</b>. Grátis, sem spam.</span></div>
      </div>
      <div className="st-cv"><Cover l={l} title={title} /></div>
      {proof && <div className="st-proof" style={{ gridColumn: "1 / -1" }}>{proof}</div>}
    </div></section>
  );
}
