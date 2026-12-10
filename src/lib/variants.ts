// Testes com várias variantes por lead magnet: escolha da variante (link fixo ou divisão inteligente), fusão de textos e cálculo dos resultados
import type { Landing } from "./landing";
import { scoreQuiz, type Area, type QuizConfig } from "./magnets";

export type ResultMode = "sins" | "score" | "top" | "money" | "profile" | "stages";
export type Profile = { key: string; name: string; tagline: string; text: string; fix: string };
export type MoneyQuestion = { text: string; key: "price" | "hours" | "discount" | "empty" | "lost"; options: { label: string; value: number }[] };
export type VariantQuiz = Partial<Pick<QuizConfig, "areas" | "questions" | "levels" | "intro" | "minutes">> & {
  result_mode?: ResultMode; label?: string;
  /** Nomes dos estágios (7–10, 4–6, 0–3 «sim») no modo "stages" */
  stages?: [string, string, string];
  profiles?: Profile[]; profile_questions?: { text: string; options: { label: string; profile: string }[] }[];
  money?: MoneyQuestion[];
};
export type Variant = {
  key: string; name: string; angle: string; paused?: boolean;
  /** Peso inicial da divisão de visitas (padrão 1). Vale até haver visitas suficientes para a divisão inteligente. */
  weight?: number;
  /** Substitui partes da página (o que não vem aqui fica igual à base). exec: null volta ao design preto. */
  landing?: Partial<Omit<Landing, "exec">> & { exec?: Landing["exec"] | null };
  quiz?: VariantQuiz;
  form?: { oneStep?: boolean };
  /** Depois do pedido, vai direto à agenda (variantes com conversa) */
  booking?: boolean;
};
export type TestInfo = { round: number; started_at: string; history?: { round: number; winner: string; ended_at: string }[] };

/** Junta a variante à página base (um nível de profundidade, como o "hero") */
export function applyLanding(base: Landing, v?: Variant | null): Landing {
  if (!v?.landing) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, val] of Object.entries(v.landing)) {
    if (val === null) { delete out[k]; continue; }
    const cur = out[k];
    out[k] = val && typeof val === "object" && !Array.isArray(val) && cur && typeof cur === "object" && !Array.isArray(cur) ? { ...(cur as object), ...(val as object) } : val;
  }
  return out as Landing;
}

/** Configuração do teste para esta variante (perguntas, áreas, modo do resultado) */
export function applyQuiz<T extends QuizConfig>(base: T, v?: Variant | null): T & { result_mode?: ResultMode } & VariantQuiz {
  if (!v?.quiz) return base as T & VariantQuiz;
  const q = v.quiz;
  const out = { ...base, ...q } as T & VariantQuiz;
  // Perguntas "de perfil" e "de dinheiro" viram perguntas normais para o ecrã do teste
  if (q.profile_questions) out.questions = q.profile_questions.map((p) => ({ text: p.text, area: "perfil", options: p.options.map((o) => ({ label: o.label, points: 0 })) }));
  if (q.money) out.questions = q.money.map((m) => ({ text: m.text, area: m.key, options: m.options.map((o) => ({ label: o.label, points: 0 })) }));
  return out;
}

export const findVariant = (vs: Variant[] | null | undefined, key?: string | null) => (key ? (vs ?? []).find((v) => v.key === key.toLowerCase()) ?? null : null);

/** Amostra de uma distribuição Beta (para a divisão inteligente) */
function gamma(k: number): number {
  if (k < 1) return gamma(1 + k) * Math.pow(Math.random(), 1 / k);
  const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number, v: number;
    do { const u1 = Math.random(), u2 = Math.random(); x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0);
    v = v * v * v; const u = Math.random();
    if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}
const beta = (a: number, b: number) => { const x = gamma(a); return x / (x + gamma(b)); };

export type Stats = Record<string, { v: number; l: number }>;

/** Escolhe a variante: amostragem de Thompson sobre a taxa de leads (as melhores recebem mais visitas). */
export function pickVariant(vs: Variant[], stats: Stats): string {
  const active = vs.filter((v) => !v.paused);
  if (!active.length) return vs[0]?.key ?? "a";
  let best = active[0].key, top = -1;
  // Poucos dados: divisão pelos pesos (a versão curta recebe mais visitas). Com dados, a divisão inteligente assume.
  const seen = active.reduce((n, v) => n + (stats[v.key]?.v ?? 0), 0);
  if (seen < 40 * active.length && active.some((v) => (v.weight ?? 1) !== 1)) {
    const total = active.reduce((n, v) => n + (v.weight ?? 1), 0);
    let r = Math.random() * total;
    for (const v of active) { r -= v.weight ?? 1; if (r <= 0) return v.key; }
    return active[active.length - 1].key;
  }
  for (const v of active) { const s = stats[v.key] ?? { v: 0, l: 0 }; const x = beta(1 + s.l, 1 + Math.max(0, s.v - s.l)); if (x > top) { top = x; best = v.key; } }
  return best;
}

/** Probabilidade de cada variante ser a melhor (simulação) */
export function probBest(keys: string[], stats: Stats, runs = 4000): Record<string, number> {
  const wins: Record<string, number> = Object.fromEntries(keys.map((k) => [k, 0]));
  if (!keys.length) return wins;
  for (let i = 0; i < runs; i++) {
    let best = keys[0], top = -1;
    for (const k of keys) { const s = stats[k] ?? { v: 0, l: 0 }; const x = beta(1 + s.l, 1 + Math.max(0, s.v - s.l)); if (x > top) { top = x; best = k; } }
    wins[best]++;
  }
  return Object.fromEntries(keys.map((k) => [k, wins[k] / runs]));
}

export type Scored = { scores: Record<string, number>; total: number; weakest: string; extra?: Record<string, unknown> };

/** Pontuação de qualquer modo de teste. scores guarda também os números do resultado (perfil, € perdidos…). */
export function scoreAny(cfg: QuizConfig & VariantQuiz, answers: number[]): Scored {
  const mode = cfg.result_mode ?? "sins";
  if (mode === "profile" && cfg.profile_questions && cfg.profiles) {
    const count: Record<string, number> = {};
    cfg.profile_questions.forEach((q, i) => { const p = q.options[answers[i]]?.profile; if (p) count[p] = (count[p] ?? 0) + 1; });
    const order = cfg.profiles.map((p) => p.key);
    const winner = [...order].sort((a, b) => (count[b] ?? 0) - (count[a] ?? 0) || order.indexOf(a) - order.indexOf(b))[0];
    const prof = cfg.profiles.find((p) => p.key === winner)!;
    const strategist = count["estratega"] ?? 0;
    const total = Math.round((100 * strategist) / Math.max(1, cfg.profile_questions.length));
    return { scores: { ...Object.fromEntries(order.map((k) => [k, count[k] ?? 0])), perfil: order.indexOf(winner) }, total, weakest: prof.name, extra: { profile: winner } };
  }
  if (mode === "money" && cfg.money) {
    const val = (k: MoneyQuestion["key"]) => { const i = cfg.money!.findIndex((m) => m.key === k); return i < 0 ? 0 : cfg.money![i].options[answers[i]]?.value ?? 0; };
    const price = val("price"), hours = val("hours"), month = hours * 4.33;
    const leakPrice = Math.max(0, 31 - price) * month;
    const leakDiscount = price * month * (val("discount") / 100);
    const leakEmpty = (val("empty") * price * month) / 12;
    const leakLost = val("lost") * price * 10;
    const parts: [string, number][] = [["Preço abaixo do mínimo", leakPrice], ["Descontos", leakDiscount], ["Meses vazios", leakEmpty], ["Propostas perdidas", leakLost]];
    const loss = Math.round(parts.reduce((a, [, x]) => a + x, 0) / 10) * 10;
    const top = [...parts].sort((a, b) => b[1] - a[1])[0];
    const total = Math.max(0, Math.min(100, Math.round(100 - loss / 25)));
    return { scores: { perda: loss, ...Object.fromEntries(parts.map(([n, x]) => [n, Math.round(x)])) }, total, weakest: top[1] > 0 ? top[0] : "Nenhuma fuga grande", extra: { loss } };
  }
  if (mode === "stages") {
    const yes = answers.filter((a) => a === 0).length;
    const [hi, mid, lo] = cfg.stages ?? ["Depende do dono", "Depende de pessoas", "Depende do sistema"];
    const stage = yes >= 7 ? hi : yes >= 4 ? mid : lo;
    return { scores: { sim: yes }, total: Math.round(100 - yes * 10), weakest: stage };
  }
  const r = scoreQuiz(cfg, answers);
  return { scores: r.scores, total: r.total, weakest: r.weakest.name };
}

export const areaByName = (cfg: QuizConfig, name: string): Area | undefined => cfg.areas.find((a) => a.name === name);
