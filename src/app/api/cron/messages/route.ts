import { internalSecret } from "@/lib/stripe";
import { runScheduledMessages } from "@/lib/messaging";

/** Mensagens automáticas de WhatsApp: chamado a cada 15 minutos pela função agendada do Netlify */
export async function POST(req: Request): Promise<Response> {
  const secret = internalSecret();
  if (!secret || req.headers.get("x-internal-secret") !== secret) return new Response("sem permissão", { status: 401 });
  try {
    const r = await runScheduledMessages(secret, new Date());
    return Response.json(r);
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "erro", { status: 500 });
  }
}
