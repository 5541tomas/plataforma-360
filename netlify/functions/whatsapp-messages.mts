// Função agendada: a cada 15 minutos envia os WhatsApp automáticos (lembretes das reuniões e sequências)
async function handler(): Promise<Response> {
  const base = process.env.URL ?? "";
  const secret = process.env.APP_INTERNAL_SECRET ?? "";
  if (!base || !secret || !process.env.OPENWA_URL) return new Response("sem configuração");
  const r = await fetch(`${base}/api/cron/messages`, { method: "POST", headers: { "x-internal-secret": secret } });
  return new Response(await r.text(), { status: r.status });
}

export default handler;

export const config = { schedule: "*/15 * * * *" };
