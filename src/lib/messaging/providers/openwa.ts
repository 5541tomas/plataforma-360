/**
 * Fornecedor de WhatsApp: o servidor OpenWA próprio (código em services/openwa).
 * Duas partes: o cliente HTTP (fala a API REST do OpenWA) e o fornecedor (traduz para o domínio).
 */
import { normalizePhone } from "@/lib/whatsapp";
import { openWaConfig, type OpenWaConfig } from "../config";
import { errorText, failed, sent, type ChannelProvider, type ProviderHealth, type SendResult, type WhatsAppMessage } from "../domain";

const SESSION_STATES = ["created", "initializing", "qr_ready", "authenticating", "ready", "disconnected", "action_required", "failed"] as const;
export type OpenWaSessionState = (typeof SESSION_STATES)[number];
export type OpenWaSession = { readonly id: string; readonly status: OpenWaSessionState; readonly phone: string | null; readonly lastError: string | null };

type HttpOk = { readonly ok: true; readonly status: number; readonly body: unknown };
type HttpErr = { readonly ok: false; readonly status: number; readonly message: string };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string | null => (typeof v === "string" && v !== "" ? v : null);
const isState = (v: unknown): v is OpenWaSessionState => typeof v === "string" && (SESSION_STATES as readonly string[]).includes(v);

/** Mensagem de erro do OpenWA: `message` é texto ou uma lista (validação) */
function errorMessage(body: unknown, status: number): string {
  if (isRecord(body)) {
    const m = body.message;
    if (typeof m === "string" && m) return m;
    if (Array.isArray(m)) { const parts = m.filter((x): x is string => typeof x === "string"); if (parts.length) return parts.join("; "); }
  }
  return `O OpenWA respondeu ${status}.`;
}

export class OpenWaClient {
  constructor(private readonly cfg: OpenWaConfig) {}

  private async request(method: "GET" | "POST", path: string, json: Record<string, unknown> | null, timeoutMs: number): Promise<HttpOk | HttpErr> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(`${this.cfg.baseUrl}${path}`, {
        method, signal: ctrl.signal, cache: "no-store",
        headers: { "X-API-Key": this.cfg.apiKey, Accept: "application/json", ...(json ? { "Content-Type": "application/json" } : {}) },
        body: json ? JSON.stringify(json) : null,
      });
      const text = await res.text();
      let body: unknown = null;
      if (text) { try { body = JSON.parse(text); } catch { body = text; } }
      return res.ok ? { ok: true, status: res.status, body } : { ok: false, status: res.status, message: errorMessage(body, res.status) };
    } catch (e) {
      return { ok: false, status: 0, message: ctrl.signal.aborted ? "O servidor OpenWA não respondeu a tempo." : errorText(e, "Sem ligação ao servidor OpenWA.") };
    } finally {
      clearTimeout(timer);
    }
  }

  private sessionPath(): string { return `/api/sessions/${encodeURIComponent(this.cfg.sessionId)}`; }

  async session(): Promise<{ ok: true; session: OpenWaSession } | HttpErr> {
    const r = await this.request("GET", this.sessionPath(), null, 5000);
    if (!r.ok) return r;
    const b = r.body;
    if (!isRecord(b) || !isState(b.status)) return { ok: false, status: r.status, message: "Resposta inesperada do OpenWA." };
    return { ok: true, session: { id: str(b.id) ?? this.cfg.sessionId, status: b.status, phone: str(b.phone), lastError: str(b.lastError) } };
  }

  async sendText(chatId: string, text: string): Promise<{ ok: true; messageId: string | null } | HttpErr> {
    const r = await this.request("POST", `${this.sessionPath()}/messages/send-text`, { chatId, text: text.slice(0, 4096) }, this.cfg.timeoutMs);
    if (!r.ok) return r;
    return { ok: true, messageId: isRecord(r.body) ? str(r.body.messageId) : null };
  }
}

/** Número → id de conversa do WhatsApp (assume Portugal quando tem 9 dígitos) */
export function toChatId(phone: string): string | null {
  const n = normalizePhone(phone);
  return n ? `${n}@c.us` : null;
}

const STATE_LABEL: Record<OpenWaSessionState, string> = {
  created: "sessão criada, por iniciar", initializing: "a iniciar", qr_ready: "à espera da leitura do QR", authenticating: "a autenticar",
  ready: "ligado", disconnected: "desligado", action_required: "o WhatsApp pede uma ação no telemóvel", failed: "falhou",
};

export class OpenWaWhatsAppProvider implements ChannelProvider<"whatsapp"> {
  readonly id = "openwa";
  readonly channel = "whatsapp";
  readonly label = "WhatsApp (OpenWA)";

  private client(): OpenWaClient | null { const c = openWaConfig(); return c ? new OpenWaClient(c) : null; }

  isConfigured(): boolean { return openWaConfig() !== null; }

  async send(message: WhatsAppMessage): Promise<SendResult> {
    const client = this.client();
    if (!client) return failed(this.id, "not_configured", "O WhatsApp automático não está ligado (faltam as variáveis OPENWA_* no Netlify).");
    const chatId = toChatId(message.to);
    if (!chatId) return failed(this.id, "invalid_recipient", `Número de WhatsApp inválido: ${message.to}`);
    if (!message.text.trim()) return failed(this.id, "rejected", "A mensagem está vazia.");
    const r = await client.sendText(chatId, message.text);
    if (r.ok) return sent(this.id, r.messageId);
    if (r.status === 0) return failed(this.id, "network", r.message, true);
    if (r.status === 409 || r.status === 503) return failed(this.id, "not_connected", `O WhatsApp do servidor não está ligado: ${r.message}`, true);
    if (r.status === 401 || r.status === 403) return failed(this.id, "rejected", "O OpenWA recusou a chave da API (OPENWA_API_KEY).");
    if (r.status === 400 && /regist/i.test(r.message)) return failed(this.id, "invalid_recipient", `Este número não tem WhatsApp: ${message.to}`);
    return failed(this.id, "rejected", r.message, r.status >= 500);
  }

  async health(): Promise<ProviderHealth> {
    const client = this.client();
    if (!client) return { state: "not_configured" };
    const r = await client.session();
    if (!r.ok) return { state: "unreachable", detail: r.message };
    const s = r.session;
    const detail = `${STATE_LABEL[s.status]}${s.phone ? ` · ${s.phone}` : ""}${s.lastError && s.status !== "ready" ? ` · ${s.lastError}` : ""}`;
    return s.status === "ready" ? { state: "ready", detail } : { state: "not_ready", detail };
  }
}
