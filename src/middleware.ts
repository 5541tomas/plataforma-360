import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// Domínios próprios de lead magnets (ex.: 7erros.thomasfaria.pt): a raiz mostra a página do lead magnet
const APP_HOST = /(^localhost$|^127\.|\.netlify\.app$|^app\.)/;
const ON_DOMAIN = ["/guia", "/o/", "/ev/", "/d/", "/g/", "/r/", "/e/", "/b/", "/m/", "/u/", "/p/", "/api/t/", "/api/ics/", "/api/cron/", "/api/stripe/", "/api/pay/", "/api/magnet", "/manifest.webmanifest", "/brand/", "/icon", "/apple-icon"];
const cache = new Map<string, { route: string | null; at: number }>();

async function rpc(fn: string, args: Record<string, string>) {
  const key = fn + JSON.stringify(args);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.route;
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: "POST", headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, "Content-Type": "application/json", "Content-Profile": "p360" },
      body: JSON.stringify(args),
    });
    const route = r.ok ? ((await r.json()) as string | null) : null;
    cache.set(key, { route, at: Date.now() });
    return route;
  } catch { return hit?.route ?? null; }
}

async function routeFor(host: string) {
  const hit = cache.get(host);
  if (hit && Date.now() - hit.at < 60_000) return hit.route;
  try {
    const r = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/public_domain_route`, {
      method: "POST", headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, "Content-Type": "application/json", "Content-Profile": "p360" },
      body: JSON.stringify({ p_host: host }),
    });
    const route = r.ok ? ((await r.json()) as string | null) : null;
    cache.set(host, { route, at: Date.now() });
    return route;
  } catch { return hit?.route ?? null; }
}

export async function middleware(request: NextRequest) {
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const appHost = process.env.APP_HOST?.toLowerCase();
  const path = request.nextUrl.pathname;
  // Endereços longos (/d/org/slug) → endereço curto e com a marca (ex.: 7erros.thomasfaria.pt/teste)
  const long = request.method === "GET" && !/^(localhost|127\.)/.test(host) ? path.match(/^\/d\/([a-z0-9-]+)\/([a-z0-9-]+)\/?$/i) : null;
  if (long) {
    const canon = await rpc("public_magnet_canonical", { p_org: long[1], p_slug: long[2] });
    if (canon) {
      const target = new URL(canon);
      if (target.host !== host || target.pathname !== path) { target.search = request.nextUrl.search; return NextResponse.redirect(target, 302); }
    }
  }
  if (host && !APP_HOST.test(host) && host !== appHost) {
    const route = await routeFor(host);
    if (route) {
      if (path === "/") { const url = request.nextUrl.clone(); url.pathname = route; return NextResponse.rewrite(url); }
      if (path === "/teste") { const url = request.nextUrl.clone(); url.pathname = "/diagnostico"; return NextResponse.redirect(url, 302); } // endereço antigo
      if (path === "/diagnostico") { const quiz = await rpc("public_domain_quiz", { p_host: host }); if (quiz) { const url = request.nextUrl.clone(); url.pathname = quiz; return NextResponse.rewrite(url); } }
      if (ON_DOMAIN.some((p) => path.startsWith(p))) return NextResponse.next();
      // Páginas de nicho no mesmo domínio (ex.: /stands, /ginasios, /estudios)
      if (/^\/[a-z0-9-]{2,40}\/?$/i.test(path)) { const niche = await rpc("public_domain_path", { p_host: host, p_path: path }); if (niche) { const url = request.nextUrl.clone(); url.pathname = niche; return NextResponse.rewrite(url); } }
      const url = request.nextUrl.clone(); url.pathname = "/"; url.search = ""; return NextResponse.redirect(url);
    }
  }
  return updateSession(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
