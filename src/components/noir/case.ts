/** Textos escritos em MAIÚSCULAS passam a frase normal (maiúscula só no início, nas siglas e nos nomes próprios) */
const KEEP = new Set(["PME", "PMES", "PT", "IRS", "IVA", "CRM", "TVDE", "PDF", "RGPD", "T1", "EDRIVE", "VENCER", "FAQ", "SMS"]);
const NAMES: Record<string, string> = { PILATES: "Pilates", WHATSAPP: "WhatsApp", MIND7: "Mind7", THOMAS: "Thomas", FARIA: "Faria", TROCADO: "Trocado", GRUPO: "Grupo", NETFLIX: "Netflix", GOOGLE: "Google", INSTAGRAM: "Instagram", FACEBOOK: "Facebook" };

export function ec(s: string): string {
  if (!s || /[a-zà-ú]/.test(s)) return s;
  const t = s.split(" ").map((w) => {
    const core = w.replace(/[^A-Za-zÀ-Úà-ú0-9]/g, "");
    if (KEEP.has(core)) return w;
    const name = NAMES[core];
    return name ? w.replace(core, name) : w.toLowerCase();
  }).join(" ");
  const i = t.search(/[a-zà-ú]/i);
  return i < 0 ? t : t.slice(0, i) + t.charAt(i).toUpperCase() + t.slice(i + 1);
}
