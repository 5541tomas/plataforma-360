/** Fornecedor de email: Resend (o envio HTTP propriamente dito está em src/lib/email.ts) */
import { sendEmail } from "@/lib/email";
import { resendConfigured } from "../config";
import { errorText, failed, sent, type ChannelProvider, type EmailMessage, type ProviderHealth, type SendResult } from "../domain";

export class ResendEmailProvider implements ChannelProvider<"email"> {
  readonly id = "resend";
  readonly channel = "email";
  readonly label = "Email (Resend)";

  isConfigured(): boolean { return resendConfigured(); }

  async send(m: EmailMessage): Promise<SendResult> {
    if (!this.isConfigured()) return failed(this.id, "not_configured", "Falta a RESEND_API_KEY no Netlify.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.to)) return failed(this.id, "invalid_recipient", `Email inválido: ${m.to}`);
    try {
      await sendEmail({ to: m.to, subject: m.subject, text: m.text, outboxId: m.tracking.outboxId, base: m.tracking.base, orgName: m.orgName, sender: m.sender, internal: m.internal });
      return sent(this.id, null);
    } catch (e) {
      return failed(this.id, "rejected", errorText(e, "Erro ao enviar o email."));
    }
  }

  async health(): Promise<ProviderHealth> {
    return this.isConfigured() ? { state: "ready", detail: "chave configurada" } : { state: "not_configured" };
  }
}
