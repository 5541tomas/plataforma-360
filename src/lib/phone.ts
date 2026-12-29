/** Validação de números de telemóvel (Portugal por defeito; aceita números internacionais com + ou 00). Segura para o browser. */
export type PhoneCheck = { ok: true; formatted: string } | { ok: false; hint: string };

const PT_MOBILE = /^9[1236]\d{7}$/;
const group = (d: string) => d.replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");

export function checkPhone(raw: string): PhoneCheck {
  const t = raw.trim();
  if (!t) return { ok: false, hint: "Escreve o teu WhatsApp para receberes o guia." };
  const intl = t.startsWith("+") || t.startsWith("00");
  let d = t.replace(/\D/g, "");
  if (t.startsWith("00")) d = d.slice(2);
  if (!intl) {
    if (d.length === 12 && d.startsWith("351")) d = d.slice(3);
    else if (d.length < 9) return { ok: false, hint: `Faltam dígitos: um telemóvel português tem 9 (tens ${d.length}).` };
    else if (d.length > 9) return { ok: false, hint: `Tens dígitos a mais: um telemóvel português tem 9 (tens ${d.length}). Se for de fora, começa por + e o indicativo.` };
    if (!PT_MOBILE.test(d)) return { ok: false, hint: d.startsWith("2") ? "Esse parece um número fixo. Indica o teu telemóvel (começa por 91, 92, 93 ou 96)." : "Os telemóveis portugueses começam por 91, 92, 93 ou 96. Confirma o número." };
    return { ok: true, formatted: `+351 ${group(d)}` };
  }
  if (d.startsWith("351")) {
    const n = d.slice(3);
    return PT_MOBILE.test(n) ? { ok: true, formatted: `+351 ${group(n)}` } : { ok: false, hint: "Esse número +351 não parece um telemóvel português (91, 92, 93 ou 96, com 9 dígitos)." };
  }
  if (d.length < 8 || d.length > 15) return { ok: false, hint: "Esse número internacional parece incompleto ou comprido demais." };
  return { ok: true, formatted: `+${d}` };
}
