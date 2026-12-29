import type { createClient } from "@/lib/supabase/server";
import type { Insert } from "@/lib/supabase/rows";
type DB = Awaited<ReturnType<typeof createClient>>;

export const GOOGLE_SCOPES = [
  "openid", "email",
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/tasks",
];
const clientId = () => (process.env.GOOGLE_CLIENT_ID ?? "").trim().replace(/^["']|["']$/g, "");
const clientSecret = () => (process.env.GOOGLE_CLIENT_SECRET ?? "").trim().replace(/^["']|["']$/g, "");
export const googleClientId = clientId;
export const googleConfigured = () => !!(clientId() && clientSecret());
/** Deteta enganos comuns na configuração (ex.: segredo colado no lugar do ID) */
export const googleConfigProblem = () => {
  const id = clientId(), sec = clientSecret();
  if (!id || !sec) return null;
  if (id.startsWith("GOCSPX")) return "No Netlify, GOOGLE_CLIENT_ID tem o segredo do cliente (começa por GOCSPX-). Põe lá o ID do cliente (termina em .apps.googleusercontent.com).";
  if (!id.endsWith(".apps.googleusercontent.com")) return "No Netlify, GOOGLE_CLIENT_ID não parece um ID de cliente válido (deve terminar em .apps.googleusercontent.com).";
  if (sec.endsWith(".apps.googleusercontent.com")) return "No Netlify, GOOGLE_CLIENT_SECRET tem o ID do cliente. Põe lá o segredo (começa por GOCSPX-).";
  return null;
};
export const redirectUri = (origin: string) => `${origin}/api/google/callback`;

export async function exchangeCode(code: string, origin: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code, client_id: clientId(), client_secret: clientSecret(),
      redirect_uri: redirectUri(origin), grant_type: "authorization_code",
    }),
  });
  if (!res.ok) {
    const j = (await res.json().catch(() => ({}))) as { error?: string; error_description?: string };
    const why = j.error === "invalid_client" ? "o ID ou o segredo do cliente não estão corretos no Netlify (GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET)"
      : j.error === "redirect_uri_mismatch" ? "o URI de redirecionamento na Google Cloud não é exatamente o da plataforma"
      : j.error === "invalid_grant" ? "a autorização expirou — tenta ligar de novo" : (j.error_description || j.error || "erro desconhecido");
    throw new Error(`Google recusou a ligação (${res.status}): ${why}.`);
  }
  return res.json() as Promise<{ access_token: string; refresh_token?: string; expires_in: number; id_token?: string }>;
}

export async function refresh(refreshToken: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: refreshToken, client_id: clientId(), client_secret: clientSecret(), grant_type: "refresh_token" }),
  });
  if (!res.ok) throw new Error("A ligação ao Google expirou. Volta a ligar a conta nas Definições.");
  return res.json() as Promise<{ access_token: string; expires_in: number }>;
}

/** Explica em português porque o Google recusou um pedido */
export async function googleError(r: Response, url: string) {
  const j = (await r.json().catch(() => ({}))) as { error?: { message?: string; status?: string; errors?: { reason?: string }[]; details?: { reason?: string }[] } };
  const reason = j.error?.errors?.[0]?.reason ?? j.error?.details?.[0]?.reason ?? j.error?.status ?? "";
  const api = url.includes("gmail") ? "Gmail API" : url.includes("calendar") ? "Google Calendar API" : url.includes("tasks") ? "Google Tasks API" : "API do Google";
  if (/accessNotConfigured|SERVICE_DISABLED|disabled/i.test(reason + (j.error?.message ?? ""))) return `A ${api} não está ativada no projeto da Google Cloud. Vai a APIs e serviços → Biblioteca, procura “${api}” e carrega em Ativar. Depois espera 2 minutos e sincroniza de novo.`;
  if (/insufficient|ACCESS_TOKEN_SCOPE_INSUFFICIENT|PERMISSION_DENIED/i.test(reason + (j.error?.message ?? ""))) return `A ligação não tem permissão para a ${api}. Em Definições, desliga a conta Google e volta a ligar, aceitando todas as permissões.`;
  return `Erro do Google (${r.status}) ao sincronizar com a ${api}${j.error?.message ? `: ${j.error.message}` : ""}.`;
}

/** Email da conta a partir do id_token (recebido diretamente da Google por TLS) */
export function emailFromIdToken(idToken?: string) {
  if (!idToken) return null;
  try { return (JSON.parse(Buffer.from(idToken.split(".")[1], "base64url").toString()) as { email?: string }).email ?? null; } catch { return null; }
}

const headerOf = (h: { name: string; value: string }[], n: string) => h.find((x) => x.name.toLowerCase() === n.toLowerCase())?.value ?? "";
const emailsIn = (s: string) => (s.toLowerCase().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/g) ?? []);

export type SyncResult = { emails: number; meetings: number };

type GmailList = { messages?: { id: string }[] };
type GmailMessage = { snippet?: string; internalDate?: string; payload?: { headers?: { name: string; value: string }[] } };
type CalendarEvent = { id: string; summary?: string; status?: string; start?: { dateTime?: string; date?: string }; attendees?: { email: string }[] };
type CalendarList = { items?: CalendarEvent[] };

/** Importa emails e reuniões com contactos do CRM para o histórico (atividades). */
export async function syncGoogle(supabase: DB, orgId: string, userId: string): Promise<SyncResult> {
  const { data: integ } = await supabase.from("integrations").select("*").eq("org_id", orgId).eq("user_id", userId).eq("provider", "google").maybeSingle();
  if (!integ?.refresh_token) throw new Error("Conta Google não ligada.");
  let token = integ.access_token as string | null;
  if (!token || !integ.expires_at || new Date(integ.expires_at).getTime() < Date.now() + 60_000) {
    const t = await refresh(integ.refresh_token);
    token = t.access_token;
    await supabase.from("integrations").update({ access_token: token, expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString() })
      .eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
  }
  const g = async <T>(url: string): Promise<T> => {
    const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    if (!r.ok) throw new Error(await googleError(r, url));
    return (await r.json()) as T;
  };

  // Contactos com email → negócio mais recente desse contacto
  const { data: contacts } = await supabase.from("contacts").select("id, email, company_id").eq("org_id", orgId).not("email", "is", null);
  const { data: deals } = await supabase.from("deals").select("id, contact_id, company_id, created_at").eq("org_id", orgId).order("created_at", { ascending: false });
  const byEmail = new Map<string, { contactId: string; dealId: string | null; companyId: string | null }>();
  (contacts ?? []).forEach((c) => {
    const e = c.email!.trim().toLowerCase();
    const d = (deals ?? []).find((x) => x.contact_id === c.id) ?? (c.company_id ? (deals ?? []).find((x) => x.company_id === c.company_id) : undefined);
    byEmail.set(e, { contactId: c.id, dealId: d?.id ?? null, companyId: c.company_id });
  });
  if (byEmail.size === 0) {
    await supabase.from("integrations").update({ last_sync_at: new Date().toISOString() }).eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
    return { emails: 0, meetings: 0 };
  }
  const own = (integ.account_email ?? "").toLowerCase();
  const sinceDays = integ.last_sync_at ? Math.max(1, Math.ceil((Date.now() - new Date(integ.last_sync_at).getTime()) / 864e5) + 1) : 60;
  const rows: Insert<"activities">[] = [];

  // Gmail: pesquisa por blocos de 15 endereços
  const all = [...byEmail.keys()];
  const seen = new Set<string>();
  for (let i = 0; i < all.length; i += 15) {
    const group = all.slice(i, i + 15).join(" OR ");
    const q = encodeURIComponent(`newer_than:${sinceDays}d {from:(${group}) to:(${group})}`);
    const list = await g<GmailList>(`https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=100&q=${q}`);
    for (const m of list.messages ?? []) {
      if (seen.has(m.id)) continue; seen.add(m.id);
      const msg = await g<GmailMessage>(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${m.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Cc&metadataHeaders=Subject&metadataHeaders=Date`);
      const h = msg.payload?.headers ?? [];
      const from = emailsIn(headerOf(h, "From"))[0] ?? "";
      const others = [...emailsIn(headerOf(h, "From")), ...emailsIn(headerOf(h, "To")), ...emailsIn(headerOf(h, "Cc"))].filter((e) => e !== own);
      const match = others.map((e) => byEmail.get(e)).find(Boolean);
      if (!match) continue;
      const incoming = from !== own;
      const subject = headerOf(h, "Subject") || "(sem assunto)";
      rows.push({
        org_id: orgId, deal_id: match.dealId, contact_id: match.contactId, company_id: match.companyId, type: "email",
        summary: `${incoming ? "Recebido" : "Enviado"}: ${subject}${msg.snippet ? `\n${String(msg.snippet).slice(0, 220)}` : ""}`,
        occurred_at: new Date(Number(msg.internalDate)).toISOString(), done: true, external_id: `gmail:${m.id}`,
      });
    }
  }

  // Calendar: 30 dias para trás e 30 para a frente
  const tMin = new Date(Date.now() - Math.max(sinceDays, 30) * 864e5).toISOString();
  const tMax = new Date(Date.now() + 30 * 864e5).toISOString();
  const ev = await g<CalendarList>(`https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${encodeURIComponent(tMin)}&timeMax=${encodeURIComponent(tMax)}`);
  for (const e of ev.items ?? []) {
    if (e.status === "cancelled") continue;
    const match = (e.attendees ?? []).map((a) => byEmail.get(a.email.toLowerCase())).find(Boolean);
    if (!match) continue;
    const start = e.start?.dateTime ?? e.start?.date;
    if (!start) continue;
    rows.push({
      org_id: orgId, deal_id: match.dealId, contact_id: match.contactId, company_id: match.companyId, type: "meeting",
      summary: `Reunião: ${e.summary ?? "(sem título)"}`, occurred_at: new Date(start).toISOString(),
      done: new Date(start).getTime() <= Date.now(), external_id: `gcal:${e.id}`,
    });
  }


  let inserted = { emails: 0, meetings: 0 };
  if (rows.length) {
    const { data, error } = await supabase.from("activities").upsert(rows, { onConflict: "org_id,external_id", ignoreDuplicates: true }).select("type");
    if (error) throw new Error(error.message);
    inserted = { emails: (data ?? []).filter((r) => r.type === "email").length, meetings: (data ?? []).filter((r) => r.type === "meeting").length };
    // atualizar "último contacto" dos negócios com emails/reuniões passados
    const latest = new Map<string, string>();
    rows.forEach((r) => { if (r.deal_id && r.done && (!latest.get(r.deal_id as string) || latest.get(r.deal_id as string)! < (r.occurred_at as string))) latest.set(r.deal_id as string, r.occurred_at as string); });
    for (const [id, at] of latest) await supabase.from("deals").update({ last_activity_at: at }).eq("id", id).lt("last_activity_at", at);
  }
  await supabase.from("integrations").update({ last_sync_at: new Date().toISOString() }).eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
  return inserted;
}

/** Token de acesso válido da conta Google do utilizador (renova-o se tiver expirado); null se a conta não estiver ligada */
export async function googleAccess(supabase: DB, orgId: string, userId: string): Promise<string | null> {
  const { data: integ } = await supabase.from("integrations").select("*").eq("org_id", orgId).eq("user_id", userId).eq("provider", "google").maybeSingle();
  if (!integ?.refresh_token) return null;
  const valid = integ.access_token && integ.expires_at && new Date(integ.expires_at).getTime() >= Date.now() + 60_000;
  if (valid) return integ.access_token as string;
  const t = await refresh(integ.refresh_token);
  await supabase.from("integrations").update({ access_token: t.access_token, expires_at: new Date(Date.now() + t.expires_in * 1000).toISOString() })
    .eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
  return t.access_token;
}

export type GoogleEvent = { readonly id: string; readonly title: string; readonly start: string; readonly end: string; readonly allDay: boolean };
type RawEvent = { id: string; summary?: string; status?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string } };

/** Eventos do calendário principal entre duas datas (já sem os cancelados) */
export async function listGoogleEvents(token: string, from: Date, to: Date): Promise<GoogleEvent[]> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&maxResults=250&timeMin=${encodeURIComponent(from.toISOString())}&timeMax=${encodeURIComponent(to.toISOString())}`;
  const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  if (!r.ok) throw new Error(await googleError(r, url));
  const j = (await r.json()) as { items?: RawEvent[] };
  const out: GoogleEvent[] = [];
  for (const e of j.items ?? []) {
    if (e.status === "cancelled") continue;
    const start = e.start?.dateTime ?? e.start?.date, end = e.end?.dateTime ?? e.end?.date;
    if (!start || !end) continue;
    out.push({ id: e.id, title: e.summary ?? "(sem título)", start, end, allDay: !e.start?.dateTime });
  }
  return out;
}

/** Cria (ou atualiza, se já houver id) o evento da gravação de um convidado; devolve o id do evento */
export async function saveGuestEvent(token: string, eventId: string | null, g: { name: string; phone: string; email: string | null; startsAt: Date }): Promise<string> {
  const end = new Date(g.startsAt.getTime() + 60 * 60000);
  const body = {
    summary: `Podcast · Conversas para Vencer · ${g.name}`,
    description: [`Convidado: ${g.name}`, `Telemóvel: ${g.phone}`, g.email ? `Email: ${g.email}` : null, "", "Link da chamada: enviar no dia da gravação."].filter((l): l is string => l !== null).join("\n"),
    start: { dateTime: g.startsAt.toISOString() }, end: { dateTime: end.toISOString() }, reminders: { useDefault: true },
  };
  const base = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  if (eventId) {
    const r = await fetch(`${base}/${encodeURIComponent(eventId)}`, { method: "PATCH", headers, body: JSON.stringify(body) });
    if (r.ok) return eventId;
    if (r.status !== 404 && r.status !== 410) throw new Error(await googleError(r, base));
  }
  const r = await fetch(base, { method: "POST", headers, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(await googleError(r, base));
  return ((await r.json()) as { id: string }).id;
}

export async function deleteGoogleEvent(token: string, eventId: string): Promise<void> {
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`;
  const r = await fetch(url, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  if (!r.ok && r.status !== 404 && r.status !== 410) throw new Error(await googleError(r, url));
}
