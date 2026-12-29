"use client";
import { useRef, useState } from "react";
import { ec } from "./case";
import { safeSubmit } from "./safe-submit";
import { checkPhone } from "@/lib/phone";

/** Formulário do guia em 2 passos: 1) nome + email (o guia sai logo por email); 2) WhatsApp e área (opcionais, mas ajudam). */
export function GuideForm({ org, slug, areas, consent, cta, note, submit, error, utm, form, oneStep }: { org: string; slug: string; areas: string[]; consent: string; cta: string; note?: string; submit: (fd: FormData) => Promise<void>; error?: string; utm?: string; form?: { company?: boolean; areaLabel?: string; areaPlaceholder?: string }; oneStep?: boolean }) {
  const one = !!oneStep;
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState(""), [company, setCompany] = useState(""), [email, setEmail] = useState(""), [phone, setPhone] = useState(""), [ok, setOk] = useState(false), [sending, setSending] = useState(false);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const step1 = name.trim().length > 1 && emailOk && ok;
  const pc = checkPhone(phone);
  const phoneOk = pc.ok;
  const next = () => { if (!step1) return; setStep(2); setTimeout(() => phoneRef.current?.focus(), 50); };
  return (
    <form id="guia" noValidate className="nr-card" onKeyDown={(e) => { if (e.key === "Enter" && step === 1 && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); next(); } }}
      action={async (fd) => { if (step === 1 && !one) return next(); if (sending || !step1 || !phoneOk) return; setSending(true); await safeSubmit(submit, fd); setSending(false); }}>
      {error && <p className="nr-err" role="alert">{error}</p>}
      <input type="hidden" name="org" value={org} /><input type="hidden" name="slug" value={slug} /><input type="hidden" name="utm" value={utm ?? "{}"} />
      <div aria-hidden="true" style={{ position: "absolute", left: -9999 }}><label>Site <input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {!one && <><div className="nr-q-meta" style={{ marginBottom: 18 }}><span>Passo {step} de 2</span><span className="nr-step-hint">{step === 1 ? "Para onde envio o guia?" : "Último passo"}</span></div>
      <div className="nr-q-bar" style={{ margin: "-6px 0 22px" }}><i style={{ width: step === 1 ? "50%" : "100%" }} /></div></>}
      <div className="nr-fields" hidden={!one && step !== 1}>
        <label className="nr-field">O teu nome<input name="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" placeholder="Como te chamas?" /></label>
        <label className="nr-field">O teu email<input name="email" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="nome@email.com" /></label>
      </div>
      {(step === 1 && !one) && <label className="nr-check"><input type="checkbox" name="consent" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>{consent} <a href="#privacidade">Política de privacidade</a>.</span></label>}
      {step === 2 && !one && <input type="hidden" name="consent" value={ok ? "on" : ""} />}
      <div className="nr-fields" hidden={!one && step !== 2} style={{ marginBottom: one ? 0 : 24, marginTop: one ? 22 : 0 }}>
        <label className="nr-field">O teu WhatsApp<input ref={phoneRef} name="phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="912 345 678" /></label>
        {!one && form?.company && <label className="nr-field">A tua empresa (opcional)<input name="company" value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" placeholder="Nome da empresa" /></label>}
        {!one && <label className="nr-field">{form?.areaLabel ?? "O que fazes"} (opcional)<select name="area" defaultValue=""><option value="">{form?.areaPlaceholder ?? "Escolhe a tua área"}</option>{areas.map((a) => <option key={a}>{a}</option>)}</select></label>}
      </div>
      {one && <label className="nr-check"><input type="checkbox" name="consent" checked={ok} onChange={(e) => setOk(e.target.checked)} /><span>{consent} <a href="#privacidade">Política de privacidade</a>.</span></label>}
      {one ? <button className="nr-cta" aria-disabled={!(step1 && phoneOk)} disabled={sending}><span>{sending ? "A enviar…" : ec(cta)}</span><span className="arw">→</span></button>
        : step === 1
        ? <button type="button" onClick={next} className="nr-cta" aria-disabled={!step1}><span>Continuar</span><span className="arw">→</span></button>
        : <button className="nr-cta" aria-disabled={!phoneOk} disabled={sending}><span>{sending ? "A enviar…" : ec(cta)}</span><span className="arw">→</span></button>}
      {one && !(step1 && phoneOk) && <p className="nr-hint">Preenche nome, email e WhatsApp e aceita receber mensagens para continuar.</p>}
      {step === 1 && !one && !step1 && <p className="nr-hint">Escreve o teu nome e email, e aceita receber mensagens para continuar.</p>}
      {step === 2 && !one && <p className="nr-note" style={{ marginTop: 12 }}>O guia segue para <b className="nr-b">{email.trim()}</b> e para o teu WhatsApp. <button type="button" className="nr-back" onClick={() => setStep(1)}>Alterar</button></p>}
      {(step === 2 || one) && pc.ok && <p className="nr-note" style={{ marginTop: 10 }}>✓ Vamos enviar para o WhatsApp <b className="nr-b">{pc.formatted}</b>. Está certo?</p>}
      {step === 2 && !one && !phoneOk && <p className="nr-hint">{!pc.ok ? pc.hint : ""}</p>}
      {(step === 1 || one) && <p className="nr-note" style={{ marginTop: 10, opacity: .85 }}>✓ Grátis · ✓ Sem spam · ✓ Chega ao teu email e WhatsApp em 1 minuto</p>}
      {note && (step === 1 || one) && <p className="nr-note">{note}</p>}
    </form>
  );
}
