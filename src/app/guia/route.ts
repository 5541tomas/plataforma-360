import { NextResponse, type NextRequest } from "next/server";
import { anonClient } from "@/lib/supabase/anon";

/** Link curto do guia: https://7erros.thomasfaria.pt/guia → PDF do guia desse domínio */
export async function GET(req: NextRequest) {
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const sb = anonClient();
  const { data: route } = await sb.rpc("public_domain_route", { p_host: host });
  const m = typeof route === "string" ? route.match(/^\/d\/([^/]+)\/([^/]+)$/) : null;
  if (m) {
    const { data } = await sb.rpc("public_magnet_peek", { p_org: m[1], p_slug: m[2] });
    const url = (data as { offer?: { guide_url?: string } } | null)?.offer?.guide_url;
    if (url && /^https:\/\//.test(url)) return NextResponse.redirect(url, 302);
  }
  return NextResponse.redirect(new URL("/", req.url), 302);
}
