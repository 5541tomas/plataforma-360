"use client";
/** Envia pela Server Action; se a página for de um deploy anterior (ação já não existe), reenvia por POST normal. */
export async function safeSubmit(submit: (fd: FormData) => Promise<void>, fd: FormData) {
  try {
    await submit(fd);
  } catch (e) {
    const d = (e as { digest?: string })?.digest;
    if (typeof d === "string" && (d.startsWith("NEXT_REDIRECT") || d.startsWith("NEXT_HTTP_ERROR"))) throw e;
    const f = document.createElement("form");
    f.method = "POST"; f.action = "/api/magnet"; f.style.display = "none";
    fd.forEach((v, k) => { if (typeof v !== "string") return; const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); });
    document.body.appendChild(f); f.submit();
    await new Promise(() => {}); // a página vai mudar
  }
}
