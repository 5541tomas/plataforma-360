import { NextResponse, type NextRequest } from "next/server";
import { anonClient } from "@/lib/supabase/anon";

/** Guia servido no próprio domínio (ex.: https://7erros.thomasfaria.pt/guia): a pessoa nunca vê endereços técnicos. */
export async function GET(req: NextRequest) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const sb = anonClient();
  const { data: route } = await sb.rpc("public_domain_route", { p_host: host });
  const m = typeof route === "string" ? route.match(/^\/d\/([^/]+)\/([^/]+)$/) : null;
  if (m) {
    const { data } = await sb.rpc("public_magnet_peek", { p_org: m[1], p_slug: m[2] });
    const d = data as { title?: string; offer?: { guide_url?: string } } | null;
    const url = d?.offer?.guide_url;
    if (url && /^https:\/\//.test(url)) {
      const ours = url.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/`);
      if (!ours) return NextResponse.redirect(url, 302); // link externo (Drive, Dropbox…)
      const r = await fetch(url, { next: { revalidate: 300 } });
      if (r.ok && r.body) {
        const name = (d?.title ?? "guia").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "guia";
        return new NextResponse(r.body, { headers: {
          "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}.pdf"`,
          "Cache-Control": "public, max-age=300, s-maxage=3600", ...(r.headers.get("content-length") ? { "Content-Length": r.headers.get("content-length")! } : {}),
        } });
      }
    }
  }
  return NextResponse.redirect(new URL("/", req.url), 302);
}
