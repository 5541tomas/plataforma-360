import { messagingRepo } from "@/lib/messaging/repository";
import { parseEnvelope, validSignature, webhookSecret } from "@/lib/messaging/webhook";

export const dynamic = "force-dynamic";

/** Recebe os eventos do OpenWA: mensagens recebidas e enviadas, e estados de entrega */
export async function POST(req: Request): Promise<Response> {
  const secret = webhookSecret();
  const internal = (process.env.APP_INTERNAL_SECRET ?? "").trim();
  if (!secret || !internal) return new Response("not configured", { status: 503 });
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-openwa-signature"), secret)) return new Response("bad signature", { status: 401 });
  const env = parseEnvelope(raw);
  if (!env) return new Response("bad payload", { status: 400 });
  try {
    await messagingRepo.inbound(internal, env.event, env.data);
  } catch (e) {
    // 500 faz o OpenWA tentar outra vez mais tarde
    return new Response(e instanceof Error ? e.message : "error", { status: 500 });
  }
  return Response.json({ ok: true });
}
