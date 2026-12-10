// Função agendada: a cada minuto envia os guias cujo pedido tem mais de 5 minutos (email e WhatsApp)
async function handler(): Promise<Response> {
  const base = process.env.URL ?? "";
  const secret = process.env.APP_INTERNAL_SECRET ?? "";
  if (!base || !secret) return new Response("sem configuração");
  const r = await fetch(`${base}/api/cron/guides`, { method: "POST", headers: { "x-internal-secret": secret } });
  return new Response(await r.text(), { status: r.status });
}

export default handler;

export const config = { schedule: "* * * * *" };
