import { NextResponse, type NextRequest } from "next/server";
import { submitMagnet } from "@/app/d/[org]/[slug]/actions";

/** Plano B do formulário dos lead magnets: quando a página foi aberta antes de um deploy novo,
 *  a Server Action antiga já não existe. O formulário cai aqui por POST normal e segue o mesmo caminho. */
export async function POST(req: NextRequest) {
  const fd = await req.formData();
  try {
    await submitMagnet(fd);
  } catch (e) {
    const d = (e as { digest?: string })?.digest;
    if (typeof d === "string" && d.startsWith("NEXT_REDIRECT")) {
      const to = d.split(";")[2] || "/";
      return NextResponse.redirect(new URL(to, req.url), 303);
    }
    throw e;
  }
  return NextResponse.redirect(new URL("/", req.url), 303);
}
