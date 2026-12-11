/**
 * Mensagens: WhatsApp (OpenWA) e email (Resend) em camadas.
 *
 *   domain.ts      tipos e contrato de um canal (sem dependências)
 *   config.ts      variáveis de ambiente dos fornecedores
 *   providers/     adaptadores: openwa.ts (WhatsApp), resend.ts (email)
 *   registry.ts    que fornecedor serve cada canal
 *   service.ts     send(): a única porta de saída
 *   repository.ts  reservas e histórico na base de dados
 *   templates.ts   textos das mensagens automáticas
 *   jobs.ts        casos de uso: guia após o pedido, confirmação e lembrete das reuniões, sequências
 */
export type { ChannelKind, OutboundMessage, SendResult, ProviderHealth } from "./domain";
export { send } from "./service";
export { channelReady, providerFor, providersFor } from "./registry";
export { messagingRepo } from "./repository";
export { podcastMessage, type PodcastStepKey } from "./templates";
export { sendMagnetGuide, sendBookingConfirmation, runScheduledMessages, runPodcastMessages, withinSendingHours, type JobReport } from "./jobs";
