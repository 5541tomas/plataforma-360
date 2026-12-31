/** Cor de uma etiqueta (sempre a mesma para o mesmo texto). Fica fora do componente de cliente para o servidor a poder usar. */
const PALETTE = ["bg-accent-soft text-accent-ink", "bg-good-soft text-good", "bg-warn-soft text-[#8F4300]", "bg-[#EFE8F8] text-[#5B3A8C]", "bg-[#E4F2F4] text-[#1F6B75]", "bg-[#F6E6EC] text-[#8A2E52]"];
export const tagColor = (t: string) => { let h = 0; for (const c of t.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };
