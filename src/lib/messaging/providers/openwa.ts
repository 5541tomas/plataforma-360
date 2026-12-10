/**
 * Fornecedor de WhatsApp: o servidor OpenWA próprio (código em services/openwa).
 * Duas partes: o cliente HTTP (fala a API REST do OpenWA) e o fornecedor (traduz para o domínio).
 */
import { normalizePhone } from "@/lib/whatsapp";
import { OPENWA_SESSION_NAME, openWaConfig, type OpenWaConfig } from "../config";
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

type Method = "GET" | "POST" | "PUT" | "DELETE";
type Fail = HttpErr;

const toSession = (b: unknown): OpenWaSession | null =>
  isRecord(b) && isState(b.status) && typeof b.id === "string"
    ? { id: b.id, status: b.status, phone: str(b.phone), lastError: str(b.lastError) }
    : null;

/** Ids de sessão já encontrados por nome (evita listar as sessões a cada envio) */
const sessionIdCache = new Map<string, string>();

export class OpenWaClient {
  constructor(private readonly cfg: OpenWaConfig) {}

  private async request(method: Method, path: string, json: Record<string, unknown> | null, timeoutMs: number): Promise<HttpOk | HttpErr> {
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

  /** Id da sessão: o configurado, ou o da sessão "plataforma-360" (null se ainda não existe) */
  async sessionId(): Promise<{ ok: true; id: string | null } | Fail> {
    if (this.cfg.sessionId) return { ok: true, id: this.cfg.sessionId };
    const cached = sessionIdCache.get(this.cfg.baseUrl);
    if (cached) return { ok: true, id: cached };
    const r = await this.request("GET", "/api/sessions", null, 5000);
    if (!r.ok) return r;
    const byName = Array.isArray(r.body)
      ? r.body.find((b): b is Record<string, unknown> => isRecord(b) && b.name === OPENWA_SESSION_NAME)
      : undefined;
    const id = byName && typeof byName.id === "string" ? byName.id : null;
    if (id) sessionIdCache.set(this.cfg.baseUrl, id);
    return { ok: true, id };
  }

  private async sessionPath(): Promise<{ ok: true; path: string } | Fail> {
    const r = await this.sessionId();
    if (!r.ok) return r;
    if (!r.id) return { ok: false, status: 409, message: "Ainda não ligaste o WhatsApp (Definições → WhatsApp → Ligar)." };
    return { ok: true, path: `/api/sessions/${encodeURIComponent(r.id)}` };
  }

  async session(): Promise<{ ok: true; session: OpenWaSession | null } | Fail> {
    const p = await this.sessionPath();
    if (!p.ok) return p.status === 409 ? { ok: true, session: null } : p;
    const r = await this.request("GET", p.path, null, 5000);
    if (!r.ok) {
      if (r.status === 404) { sessionIdCache.delete(this.cfg.baseUrl); return { ok: true, session: null }; }
      return r;
    }
    const s = toSession(r.body);
    return s ? { ok: true, session: s } : { ok: false, status: r.status, message: "Resposta inesperada do OpenWA." };
  }

  /** Cria a sessão "plataforma-360" se não existir e põe-na a arrancar (gera o QR) */
  async ensureStarted(): Promise<{ ok: true; session: OpenWaSession } | Fail> {
    let id = (await this.sessionId());
    if (!id.ok) return id;
    if (!id.id) {
      const c = await this.request("POST", "/api/sessions", { name: OPENWA_SESSION_NAME }, this.cfg.timeoutMs);
      if (!c.ok) return c;
      const created = toSession(c.body);
      if (!created) return { ok: false, status: c.status, message: "Resposta inesperada do OpenWA ao criar a sessão." };
      sessionIdCache.set(this.cfg.baseUrl, created.id);
      id = { ok: true, id: created.id };
    }
    const cur = await this.session();
    if (!cur.ok) return cur;
    if (cur.session && ["ready", "qr_ready", "authenticating", "initializing"].includes(cur.session.status)) return { ok: true, session: cur.session };
    const st = await this.request("POST", `/api/sessions/${encodeURIComponent(id.id ?? "")}/start`, null, 30000);
    if (!st.ok && st.status !== 409) return st;
    const after = await this.session();
    if (!after.ok) return after;
    return after.session ? { ok: true, session: after.session } : { ok: false, status: 404, message: "A sessão não ficou criada no OpenWA." };
  }

  /** QR de ligação (imagem PNG em data URL), quando a sessão está à espera de leitura */
  async qr(): Promise<{ ok: true; qr: string | null; status: OpenWaSessionState | null } | Fail> {
    const p = await this.sessionPath();
    if (!p.ok) return p;
    const r = await this.request("GET", `${p.path}/qr`, null, 10000);
    if (!r.ok) return r.status === 400 || r.status === 404 ? { ok: true, qr: null, status: null } : r;
    const b = r.body;
    return { ok: true, qr: isRecord(b) ? str(b.qrCode) : null, status: isRecord(b) && isState(b.status) ? b.status : null };
  }

  /** Regista (ou atualiza) o webhook que envia as mensagens recebidas para a plataforma */
  async ensureWebhook(url: string, secret: string): Promise<{ ok: true } | Fail> {
    const p = await this.sessionPath();
    if (!p.ok) return p;
    // `active` só existe na atualização (a criação recusa campos desconhecidos com 400)
    const create = { url, secret, events: ["message.received", "message.sent", "message.ack", "session.status"] };
    const update = { ...create, active: true };
    const list = await this.request("GET", `${p.path}/webhooks`, null, 5000);
    if (!list.ok) return list;
    const existing = Array.isArray(list.body)
      ? list.body.find((w): w is Record<string, unknown> => isRecord(w) && w.url === url && typeof w.id === "string")
      : undefined;
    const r = existing && typeof existing.id === "string"
      ? await this.request("PUT", `${p.path}/webhooks/${encodeURIComponent(existing.id)}`, update, this.cfg.timeoutMs)
      : await this.request("POST", `${p.path}/webhooks`, create, this.cfg.timeoutMs);
    return r.ok ? { ok: true } : r;
  }

  /** Desliga o número (termina a sessão do WhatsApp Web) */
  async logout(): Promise<{ ok: true } | Fail> {
    const p = await this.sessionPath();
    if (!p.ok) return p;
    const r = await this.request("POST", `${p.path}/logout`, null, this.cfg.timeoutMs);
    return r.ok || r.status === 404 ? { ok: true } : r;
  }

  async sendText(chatId: string, text: string): Promise<{ ok: true; messageId: string | null } | HttpErr> {
    const p = await this.sessionPath();
    if (!p.ok) return p;
    const r = await this.request("POST", `${p.path}/messages/send-text`, { chatId, text: text.slice(0, 4096) }, this.cfg.timeoutMs);
    if (!r.ok) return r;
    return { ok: true, messageId: isRecord(r.body) ? str(r.body.messageId) : null };
  }
}

/** Cliente do servidor OpenWA configurado (null se faltar OPENWA_URL / OPENWA_API_KEY) */
export function openWaClient(): OpenWaClient | null {
  const c = openWaConfig();
  return c ? new OpenWaClient(c) : null;
}

/** Número → id de conversa do WhatsApp (assume Portugal quando tem 9 dígitos) */
export function toChatId(phone: string): string | null {
  // Já é um id de conversa (ex.: resposta a uma conversa aberta pelo cliente)
  if (/^[0-9a-z.:-]+@(c\.us|lid|s\.whatsapp\.net)$/i.test(phone)) return phone;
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
    if (!s) return { state: "not_ready", detail: "servidor ligado; falta ligar o número (ler o QR)" };
    const detail = `${STATE_LABEL[s.status]}${s.phone ? ` · ${s.phone}` : ""}${s.lastError && s.status !== "ready" ? ` · ${s.lastError}` : ""}`;
    return s.status === "ready" ? { state: "ready", detail } : { state: "not_ready", detail };
  }
}
