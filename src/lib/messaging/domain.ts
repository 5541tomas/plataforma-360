/**
 * Camada de domínio das mensagens: o que é uma mensagem, um envio e um canal.
 * Não sabe nada de OpenWA, Resend ou da base de dados. Um canal novo (SMS, Telegram…) é um
 * fornecedor novo que implementa `ChannelProvider` e se regista em `registry.ts`.
 */
import type { Sender } from "@/lib/email";

export type ChannelKind = "whatsapp" | "email";

export type WhatsAppMessage = { readonly channel: "whatsapp"; readonly to: string; readonly text: string };

export type EmailMessage = {
  readonly channel: "email";
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly sender: Sender;
  readonly orgName: string;
  /** Endereço da app e id da mensagem na fila, para os links rastreados e o cancelamento */
  readonly tracking: { readonly base: string; readonly outboxId: string };
  /** Mensagem interna (alertas para o dono): sem rastreio nem rodapé de cancelamento */
  readonly internal: boolean;
};

export type OutboundMessage = WhatsAppMessage | EmailMessage;
export type MessageFor<C extends ChannelKind> = Extract<OutboundMessage, { channel: C }>;

export type SendFailureReason = "not_configured" | "invalid_recipient" | "not_connected" | "rejected" | "network";

export type SendResult =
  | { readonly ok: true; readonly provider: string; readonly externalId: string | null }
  | { readonly ok: false; readonly provider: string; readonly reason: SendFailureReason; readonly error: string; readonly retryable: boolean };

export type ProviderHealth =
  | { readonly state: "not_configured" }
  | { readonly state: "ready"; readonly detail: string }
  | { readonly state: "not_ready"; readonly detail: string }
  | { readonly state: "unreachable"; readonly detail: string };

export interface ChannelProvider<C extends ChannelKind> {
  readonly id: string;
  readonly channel: C;
  readonly label: string;
  isConfigured(): boolean;
  send(message: MessageFor<C>): Promise<SendResult>;
  health(): Promise<ProviderHealth>;
}

export const sent = (provider: string, externalId: string | null): SendResult => ({ ok: true, provider, externalId });

export const failed = (provider: string, reason: SendFailureReason, error: string, retryable = false): SendResult =>
  ({ ok: false, provider, reason, error, retryable });

export const errorText = (e: unknown, fallback: string): string => (e instanceof Error ? e.message : fallback);
