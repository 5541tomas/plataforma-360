import { anonClient } from "@/lib/supabase/anon";

export const dynamic = "force-dynamic";

/** Diagnóstico de velocidade: região do servidor e tempo de ida e volta à base de dados (sem dados sensíveis) */
export async function GET() {
  const db = anonClient();
  const t: number[] = [];
  for (let i = 0; i < 3; i++) { const s = performance.now(); await db.rpc("public_domain_route", { p_host: "ping.invalid" }); t.push(Math.round(performance.now() - s)); }
  return Response.json({ region: process.env.AWS_REGION ?? process.env.AWS_DEFAULT_REGION ?? "desconhecida", dbMs: t });
}
