"use client";
import { useEffect, useState } from "react";

/** Guarda a versão do teste A/B que esta pessoa viu, para ver sempre a mesma. */
export function AbCookie({ name, value }: { name: string; value: string }) {
  useEffect(() => { try { document.cookie = `${name}=${value}; path=/; max-age=${60 * 60 * 24 * 60}; samesite=lax`; } catch { /* sem cookies */ } }, [name, value]);
  return null;
}

type Fbq = ((...a: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

function loadPixel(id: string, event?: string) {
  if (!window.fbq) {
    const f = function (...a: unknown[]) { if (f.callMethod) f.callMethod(...a); else f.queue!.push(a); } as Fbq;
    f.queue = []; f.loaded = true; f.version = "2.0"; f.push = f;
    window.fbq = f; window._fbq = f;
    const s = document.createElement("script"); s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js"; document.head.appendChild(s);
    window.fbq("init", id);
  }
  window.fbq("track", "PageView");
  if (event) window.fbq("track", event);
}

const KEY = "nr-cookies";
/** Meta Pixel só depois de a pessoa aceitar (RGPD). Sem ID configurado, não mostra nada. */
export function MetaPixel({ id, event }: { id?: string | null; event?: "Lead" | "Schedule" | "CompleteRegistration" }) {
  const [ask, setAsk] = useState(false);
  useEffect(() => {
    if (!id) return;
    let v: string | null = null;
    try { v = localStorage.getItem(KEY); } catch { /* privado */ }
    if (v === "yes") loadPixel(id, event); else if (v !== "no") setAsk(true);
  }, [id, event]);
  if (!id || !ask) return null;
  const choose = (yes: boolean) => { try { localStorage.setItem(KEY, yes ? "yes" : "no"); } catch { /* */ } setAsk(false); if (yes) loadPixel(id, event); };
  return (
    <div role="dialog" aria-label="Cookies" className="nr-cookie">
      <span>Cookies de medição de anúncios. <a href="#privacidade">Saber mais</a></span>
      <div>
        <button onClick={() => choose(true)} className="y">Aceitar</button>
        <button onClick={() => choose(false)}>Recusar</button>
      </div>
      <style>{`.nr-cookie{position:fixed;left:0;right:0;bottom:0;z-index:70;background:#111;border-top:1px solid #333;padding:8px 12px calc(8px + env(safe-area-inset-bottom,0px));color:#CFCFCF;font-size:12px;line-height:1.35;display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:nowrap}.nr-cookie span{flex:1;min-width:0}
.nr-cookie div{display:flex;gap:8px}.nr-cookie button{min-height:44px;min-width:0;padding:0 12px;background:transparent;color:#CFCFCF;border:1px solid #444;font:700 11px/1 inherit;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;font-family:inherit}
.nr-cookie button.y{background:#C9A55C;color:#080808;border-color:#C9A55C}
body:has(.nr-sticky.on) .nr-cookie{bottom:calc(76px + env(safe-area-inset-bottom,0px));border:1px solid #333;left:8px;right:8px}`}</style>
    </div>
  );
}
