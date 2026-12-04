"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { anonClient } from "@/lib/supabase/anon";
import { type QuizConfig } from "@/lib/magnets";
import { applyQuiz, findVariant, scoreAny, type Variant } from "@/lib/variants";
import { afterMagnet } from "@/lib/after-submit";

export async function submitMagnet(formData: FormData) {
  const org = String(formData.get("org")), slug = String(formData.get("slug"));
  const supabase = anonClient();
  const { data: m } = await supabase.rpc("public_magnet_peek", { p_org: org, p_slug: slug });
  if (!m) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent("Página indisponível")}`);
  const mag = m as { kind: "quiz" | "ebook" | "guide"; config: QuizConfig; variants?: Variant[] | null };
  let utmIn: Record<string, string> = {};
  try { utmIn = JSON.parse(String(formData.get("utm") ?? "{}")) ?? {}; } catch { utmIn = {}; }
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
  if (mag.kind === "guide" && String(formData.get("phone") ?? "").replace(/\D/g, "").length < 9) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent("Indica o teu WhatsApp para receberes o guia")}`);
  if (email) { const { data: dup } = await supabase.rpc("public_magnet_recent", { p_org: org, p_slug: slug, p_email: email }); if (dup) redirect(mag.kind === "quiz" ? `/r/${dup}` : V?.booking ? `/b/${org}?r=${dup}` : mag.kind === "guide" ? `/g/${dup}` : `/e/${dup}`); }
  const h = await headers();
  const base = process.env.NEXT_PUBLIC_SITE_URL || `${h.get("x-forwarded-proto") ?? "https"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  const { data: rid, error } = await supabase.rpc("public_magnet_submit", {
    p_org: org, p_slug: slug, p_name: String(formData.get("name") ?? ""), p_email: String(formData.get("email") ?? ""), p_phone: String(formData.get("phone") ?? ""),
    p_answers: answers, p_scores: scores, p_total: total, p_weakest: weakest, p_consent: formData.get("consent") === "on", p_base: base,
    p_honeypot: String(formData.get("website") ?? ""), p_area: String(formData.get("area") ?? ""), ...(formData.get("company") ? { p_company: String(formData.get("company")) } : {}), p_utm: (() => { try { const u = JSON.parse(String(formData.get("utm") ?? "{}")); return u && (u.source || u.campaign || u.variant || u.ref) ? u : null; } catch { return null; } })(),
  });
  if (error) redirect(`/d/${org}/${slug}?erro=${encodeURIComponent(error.message)}${isQuiz ? "&passo=contacto&r=" + encodeURIComponent(String(formData.get("answers"))) : ""}`);
  if (!rid) redirect(`/d/${org}/${slug}`);
  await afterMagnet(String(rid), base).catch(() => {});
  redirect(mag.kind === "quiz" ? `/r/${rid}` : V?.booking ? `/b/${org}?r=${rid}` : mag.kind === "guide" ? `/g/${rid}` : `/e/${rid}`);
}
