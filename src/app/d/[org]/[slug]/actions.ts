"use server";
import { checkPhone } from "@/lib/phone";
import { rpcArgs } from "@/lib/supabase/rpc";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { anonClient } from "@/lib/supabase/anon";
import { type QuizConfig } from "@/lib/magnets";
import { applyQuiz, findVariant, scoreAny, type Variant } from "@/lib/variants";
import { afterMagnet } from "@/lib/after-submit";
import { parseUtmField } from "@/lib/utm";

export async function submitMagnet(formData: FormData) {
  const org = String(formData.get("org")), slug = String(formData.get("slug"));
  const supabase = anonClient();
  const email0 = String(formData.get("email") ?? "");
  // página e verificação de duplicado ao mesmo tempo
  const [{ data: m }, dupQ] = await Promise.all([
    supabase.rpc("public_magnet_peek", { p_org: org, p_slug: slug }),
    email0 ? supabase.rpc("public_magnet_recent", { p_org: org, p_slug: slug, p_email: email0 }) : Promise.resolve({ data: null }),
  ]);
  if (!m) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent("Página indisponível")}`);
  const mag = m as { kind: "quiz" | "ebook" | "guide"; config: QuizConfig; variants?: Variant[] | null };
  const utmIn = parseUtmField(formData.get("utm")) ?? {};
  const V = findVariant(mag.variants, utmIn.variant);
  const isQuiz = mag.kind === "quiz" || !!V?.quiz;
  let answers: number[] | null = null, scores: Record<string, number> | null = null, total = 0, weakest: string | null = null;
  if (isQuiz) {
    const cfg = applyQuiz(mag.config, V);
    try { answers = (JSON.parse(String(formData.get("answers") ?? "[]")) as unknown[]).map((x) => Number(x)); } catch { answers = []; }
    if (answers.length !== cfg.questions.length || answers.some((a) => !Number.isInteger(a) || a < 0 || a > 9)) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent("Responde a todas as perguntas")}`);
    const r = scoreAny(cfg, answers);
    scores = r.scores; total = r.total; weakest = r.weakest;
  }
  const email = String(formData.get("email") ?? "");
  if (mag.kind === "guide" && !checkPhone(String(formData.get("phone") ?? "")).ok) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent("Confirma o teu WhatsApp: o número não parece válido")}`);
  if (email) { const dup = dupQ.data; if (dup) redirect(mag.kind === "quiz" ? `/r/${dup}` : V?.booking ? `/b/${org}?r=${dup}` : mag.kind === "guide" ? `/g/${dup}` : `/e/${dup}`); }
  const h = await headers();
  const base = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const { data: rid, error } = await supabase.rpc("public_magnet_submit", rpcArgs("public_magnet_submit", {
    p_org: org, p_slug: slug, p_name: String(formData.get("name") ?? ""), p_email: String(formData.get("email") ?? ""), p_phone: String(formData.get("phone") ?? ""),
    p_answers: answers, p_scores: scores, p_total: total, p_weakest: weakest, p_consent: formData.get("consent") === "on", p_base: base,
    p_honeypot: String(formData.get("website") ?? ""), p_area: String(formData.get("area") ?? ""), ...(formData.get("company") ? { p_company: String(formData.get("company")) } : {}), p_utm: utmIn.source || utmIn.campaign || utmIn.variant || utmIn.ref ? utmIn : null,
  }));
  if (error) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent(error.message)}${isQuiz ? "&passo=contacto&r=" + encodeURIComponent(String(formData.get("answers"))) : ""}`);
  if (!rid) redirect(`/d/${org}/${slug}`);
  after(() => afterMagnet(String(rid), base).catch(() => {})); // o alerta sai depois de a pessoa já ter mudado de página
  redirect(mag.kind === "quiz" ? `/r/${rid}` : V?.booking ? `/b/${org}?r=${rid}` : mag.kind === "guide" ? `/g/${rid}` : `/e/${rid}`);
}
