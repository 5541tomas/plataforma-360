/**
 * Registo dos fornecedores por canal. Para trocar de fornecedor (ex.: API oficial do WhatsApp em vez do
 * OpenWA) ou acrescentar um alternativo, basta pô-lo na lista: o primeiro configurado é o que envia.
 */
import type { ChannelKind, ChannelProvider } from "./domain";
import { OpenWaWhatsAppProvider } from "./providers/openwa";
import { ResendEmailProvider } from "./providers/resend";

type Registry = { readonly [C in ChannelKind]: readonly ChannelProvider<C>[] };

const REGISTRY: Registry = {
  whatsapp: [new OpenWaWhatsAppProvider()],
  email: [new ResendEmailProvider()],
};

export function providersFor<C extends ChannelKind>(channel: C): readonly ChannelProvider<C>[] {
  return REGISTRY[channel];
}

/** O fornecedor que envia neste canal, ou null se nenhum estiver configurado (fica o envio manual) */
export function providerFor<C extends ChannelKind>(channel: C): ChannelProvider<C> | null {
  return providersFor(channel).find((p) => p.isConfigured()) ?? null;
}

export const channelReady = (channel: ChannelKind): boolean => providerFor(channel) !== null;
