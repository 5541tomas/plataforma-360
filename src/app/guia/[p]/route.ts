import { NextResponse, type NextRequest } from "next/server";
import { anonClient } from "@/lib/supabase/anon";

/** Guia de uma página de nicho, no próprio domínio (ex.: https://equipas.thomasfaria.pt/guia/stands) */
export async function GET(req: NextRequest, { params }: { params: Promise<{ p: string }> }) {
  const { p } = await params;
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const sb = anonClient();
  const { data: route } = await sb.rpc("public_domain_path", { p_host: host, p_path: p });
  const m = typeof route === "string" ? route.match(/^\/d\/([^/]+)\/([^/]+)$/) : null;
  if (m) {
    const { data } = await sb.rpc("public_magnet_peek", { p_org: m[1], p_slug: m[2] });
    const d = data as { title?: string; offer?: { guide_url?: string } } | null;
    const url = d?.offer?.guide_url;
    if (url && /^https:\/\//.test(url)) {
      if (!url.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/`)) return NextResponse.redirect(url, 302);
      const r = await fetch(url, { next: { revalidate: 300 } });
      if (r.ok && r.body) {
        const name = (d?.title ?? "guia").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "guia";
        return new NextResponse(r.body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}.pdf"`, "Cache-Control": "public, max-age=300, s-maxage=3600" } });
      }
    }
  }
  return NextResponse.redirect(new URL("/", req.url), 302);
}
