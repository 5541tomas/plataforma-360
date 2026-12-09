/**
 * Configuração dos fornecedores, lida das variáveis de ambiente do Netlify (nunca da base de dados).
 * OPENWA_URL        endereço do servidor OpenWA, ex.: https://wa.thomasfaria.pt
 * OPENWA_API_KEY    chave da API do OpenWA (secret)
 * OPENWA_SESSION_ID (opcional) id da sessão; sem ele, a plataforma usa a sessão "plataforma-360",
 *                   que cria sozinha quando ligas o WhatsApp em Definições (QR)
 */
export type OpenWaConfig = { readonly baseUrl: string; readonly apiKey: string; readonly sessionId: string | null; readonly timeoutMs: number };

/** Nome da sessão que a plataforma cria e usa no OpenWA */
export const OPENWA_SESSION_NAME = "plataforma-360";

const env = (name: string): string => (process.env[name] ?? "").trim();

export function openWaConfig(): OpenWaConfig | null {
  const baseUrl = env("OPENWA_URL").replace(/\/+$/, "");
  const apiKey = env("OPENWA_API_KEY");
  const sessionId = env("OPENWA_SESSION_ID") || null;
  if (!baseUrl || !apiKey) return null;
  if (!/^https?:\/\//.test(baseUrl)) return null;
  return { baseUrl, apiKey, sessionId, timeoutMs: 15000 };
}

export const resendConfigured = (): boolean => env("RESEND_API_KEY") !== "";
