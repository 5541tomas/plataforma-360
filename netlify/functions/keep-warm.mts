// Função agendada: de 5 em 5 minutos visita as páginas públicas para o servidor não "adormecer" (primeiro acesso mais rápido)
async function handler(): Promise<Response> {
  const base = process.env.URL ?? "";
  if (!base) return new Response("sem URL");
  const paths = ["/api/ping", "/d/thomasfaria/7-erros", "/d/thomasfaria/estudios"];
  const r = await Promise.allSettled(paths.map((p) => fetch(`${base}${p}`, { redirect: "manual", headers: { "user-agent": "p360-keep-warm" } })));
  return new Response(r.map((x) => (x.status === "fulfilled" ? x.value.status : "erro")).join(","));
}

export default handler;

export const config = { schedule: "*/5 * * * *" };
