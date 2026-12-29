import { internalSecret } from "@/lib/stripe";
import { messagingRepo, runPodcastMessages } from "@/lib/messaging";
import { checkWhatsAppHealth } from "@/lib/ops-alerts";
import { deliverGuide } from "@/lib/after-submit";

/** Guias por enviar (passaram 5 minutos desde o pedido): chamado a cada minuto pela função agendada do Netlify */
export async function POST(req: Request): Promise<Response> {
  const secret = internalSecret();
  if (!secret || req.headers.get("x-internal-secret") !== secret) return new Response("sem permissão", { status: 401 });
  try {
    const base0 = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const health = await checkWhatsAppHealth(secret, base0).catch((e: unknown) => `erro: ${e instanceof Error ? e.message : "?"}`);
    const ids = await messagingRepo.claimDueGuides(secret, 20);
    const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    for (const id of ids) await deliverGuide(id, base);
    const podcast = await runPodcastMessages(secret, new Date());
    return Response.json({ guides: ids.length, podcast, health });
  } catch (e) {
    return new Response(e instanceof Error ? e.message : "erro", { status: 500 });
  }
}
