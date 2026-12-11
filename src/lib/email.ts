/** Envio de email via Resend (https://resend.com). Sem chave configurada, a app usa o "abrir no meu email". */
export const emailConfigured = () => !!process.env.RESEND_API_KEY;

export type Sender = { from_name: string; from_email: string; reply_to?: string | null };
export const DEFAULT_SENDER: Sender = { from_name: "Thomas Faria", from_email: "geral@thomasfaria.pt" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FONT = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const GOLD = "#B8923F";

/** Texto simples → email com a marca (preto e dourado, fundo claro), links rastreados, pixel de abertura e rodapé de cancelamento */
export function toHtml(text: string, base: string, outboxId: string, orgName: string, internal = false) {
  const href = (u: string) => (internal ? u : `${base}/api/t/c/${outboxId}?u=${encodeURIComponent(u)}`);
  const linkify = (line: string) => esc(line).replace(/https?:\/\/[^\s<]+/g, (u) => { const raw = u.replace(/&amp;/g, "&"); return `<a href="${esc(href(raw))}" style="color:#8A6A1F;text-decoration:underline;text-underline-offset:2px">${u}</a>`; });
  const lone = /^https?:\/\/\S+$/;
  const paras = text.trim().split(/\n{2,}/).map((p) => {
    const t = p.trim();
    if (lone.test(t)) return `<p style="margin:6px 0 24px"><a href="${esc(href(t))}" style="display:inline-block;background:#0B0B0B;color:#E6C47E;text-decoration:none;font-weight:700;font-size:13px;letter-spacing:2px;text-transform:uppercase;padding:15px 26px;border-radius:2px">Abrir &nbsp;→</a></p>`;
    return `<p style="margin:0 0 18px">${p.split("\n").map(linkify).join("<br>")}</p>`;
  }).join("");
  const brand = esc(orgName.split(/\s[-–·]\s/)[0].trim().toUpperCase() || "THOMAS FARIA");
  const header = `<div style="padding:26px 36px 0"><span style="font-family:${FONT};font-weight:800;font-size:13px;letter-spacing:4px;color:#0B0B0B">${internal ? "PLATAFORMA 360" : brand}</span><span style="color:${GOLD};font-weight:800">.</span><div style="height:2px;width:36px;background:${GOLD};margin-top:14px"></div></div>`;
  const footer = internal ? "" : `<div style="padding:0 36px 30px"><div style="height:1px;background:#ECE7DA;margin:8px 0 18px"></div><p style="margin:0;font-size:12px;line-height:1.55;color:#8E8E93">Recebes este email porque falaste com ${esc(orgName)}.<br><a href="${base}/u/${outboxId}" style="color:#8E8E93;text-decoration:underline">Não quero receber mais emails</a></p></div>`;
  const pixel = internal ? "" : `<img src="${base}/api/t/o/${outboxId}" width="1" height="1" alt="" style="display:block;border:0">`;
  return `<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F4F1EA;font-family:${FONT};color:#1D1D1F">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EA"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E7E2D6;border-radius:4px"><tr><td>
${header}
<div style="padding:26px 36px 14px;font-size:16px;line-height:1.7;color:#1D1D1F">${paras}</div>
${footer}
</td></tr></table>
</td></tr></table>${pixel}</body></html>`;
}

export async function sendEmail(o: { to: string; subject: string; text: string; outboxId: string; base: string; orgName: string; sender: Sender; internal?: boolean }) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `${o.sender.from_name} <${o.sender.from_email}>`,
      to: [o.to], reply_to: o.sender.reply_to || o.sender.from_email,
      subject: o.subject,
      html: toHtml(o.text, o.base, o.outboxId, o.orgName, o.internal),
      text: o.internal ? o.text : `${o.text}\n\n—\nPara deixares de receber emails: ${o.base}/u/${o.outboxId}`,
      ...(o.internal ? {} : { headers: { "List-Unsubscribe": `<${o.base}/u/${o.outboxId}>` } }),
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(res.status === 403 ? "O domínio do remetente ainda não está verificado no Resend." : `Resend recusou o envio (${res.status}) ${body.slice(0, 160)}`);
  }
}
