/** Serviço de envio: escolhe o fornecedor do canal e envia. É a única porta de saída das mensagens. */
import { failed, type OutboundMessage, type SendResult } from "./domain";
import { providerFor } from "./registry";

export async function send(message: OutboundMessage): Promise<SendResult> {
  switch (message.channel) {
    case "whatsapp": {
      const p = providerFor("whatsapp");
      return p ? p.send(message) : failed("none", "not_configured", "O WhatsApp automático não está ligado.");
    }
    case "email": {
      const p = providerFor("email");
      return p ? p.send(message) : failed("none", "not_configured", "O envio de email não está ligado.");
    }
  }
}
