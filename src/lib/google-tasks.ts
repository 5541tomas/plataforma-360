import type { createClient } from "@/lib/supabase/server";
import { googleAccess, googleError } from "@/lib/google";
type DB = Awaited<ReturnType<typeof createClient>>;

const API = "https://tasks.googleapis.com/tasks/v1";
type GTask = { id: string; title?: string; notes?: string; status?: string; due?: string; updated: string; deleted?: boolean };
export type TasksSyncResult = { ok: boolean; connected: boolean; changed: number; error?: string };

const STAR = "★ ";
const toTitle = (title: string, prio: number) => (prio === 1 ? STAR + title : title);
const fromTitle = (t: string | undefined) => { const s = (t ?? "").trim(); return s.startsWith("★") ? { title: s.replace(/^★\s*/, "") || "(sem título)", priority: 1 } : { title: s || "(sem título)", priority: 0 }; };
const dueOut = (d: string | null) => (d ? `${d}T00:00:00.000Z` : null);
const dueIn = (d?: string) => (d ? d.slice(0, 10) : null);

/** Sincroniza (dois sentidos) as tarefas do utilizador com a lista «Plataforma 360» do Google Tasks. */
export async function syncGoogleTasks(supabase: DB, orgId: string, userId: string, opts: { force?: boolean } = {}): Promise<TasksSyncResult> {
  const { data: integ } = await supabase.from("integrations").select("tasks_list_id, tasks_synced_at, tasks_lock, refresh_token")
    .eq("org_id", orgId).eq("user_id", userId).eq("provider", "google").maybeSingle();
  if (!integ?.refresh_token) return { ok: true, connected: false, changed: 0 };
  const now = Date.now();
  if (!opts.force && integ.tasks_synced_at && now - new Date(integ.tasks_synced_at).getTime() < 20_000) return { ok: true, connected: true, changed: 0 };
  // trinco: evita duas sincronizações ao mesmo tempo
  const lockBefore = new Date(now - 60_000).toISOString();
  const { data: got } = await supabase.from("integrations").update({ tasks_lock: new Date(now).toISOString() })
    .eq("org_id", orgId).eq("user_id", userId).eq("provider", "google").or(`tasks_lock.is.null,tasks_lock.lt.${lockBefore}`).select("user_id");
  if (!got?.length) return { ok: true, connected: true, changed: 0 };
  const finish = async (error: string | null) => {
    await supabase.from("integrations").update({ tasks_lock: null, tasks_error: error, ...(error ? {} : { tasks_synced_at: new Date().toISOString() }) })
      .eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
  };
  try {
    const token = await googleAccess(supabase, orgId, userId);
    if (!token) { await finish(null); return { ok: true, connected: false, changed: 0 }; }
    const g = async (path: string, init?: RequestInit) => {
      const r = await fetch(API + path, { ...init, cache: "no-store", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.headers ?? {}) } });
      if (!r.ok && r.status !== 404 && r.status !== 410) throw new Error(await googleError(r, "tasks.googleapis.com"));
      return r;
    };
    // lista dedicada
    let listId = integ.tasks_list_id;
    if (listId && (await g(`/lists/${listId}`)).status === 404) listId = null;
    if (!listId) {
      const lists = (await (await g("/users/@me/lists?maxResults=100")).json()) as { items?: { id: string; title: string }[] };
      listId = lists.items?.find((l) => l.title === "Plataforma 360")?.id ?? ((await (await g("/users/@me/lists", { method: "POST", body: JSON.stringify({ title: "Plataforma 360" }) })).json()) as { id: string }).id;
      await supabase.from("integrations").update({ tasks_list_id: listId }).eq("org_id", orgId).eq("user_id", userId).eq("provider", "google");
    }
    // tarefas no Google (todas, com concluídas)
    const remote: GTask[] = [];
    let page: string | undefined;
    do {
      const j = (await (await g(`/lists/${listId}/tasks?showCompleted=true&showHidden=true&maxResults=100${page ? `&pageToken=${page}` : ""}`)).json()) as { items?: GTask[]; nextPageToken?: string };
      remote.push(...(j.items ?? [])); page = j.nextPageToken;
    } while (page);
    const rmap = new Map(remote.map((t) => [t.id, t]));

    // tarefas locais do utilizador (abertas + concluídas há menos de 14 dias, ou já ligadas)
    const since = new Date(now - 14 * 864e5).toISOString();
    const { data: locals } = await supabase.from("tasks").select("id, title, done, due_date, priority, notes, gtask_id, gtask_updated")
      .eq("org_id", orgId).eq("owner_id", userId).or(`done.eq.false,done_at.gte.${since},gtask_id.not.is.null`).limit(1000);
    let changed = 0;
    const seen = new Set<string>();

    for (const t of locals ?? []) {
      if (!t.gtask_id) {
        if (t.done) continue;
        const r = await g(`/lists/${listId}/tasks`, { method: "POST", body: JSON.stringify({ title: toTitle(t.title, t.priority), notes: t.notes ?? undefined, due: dueOut(t.due_date) ?? undefined }) });
        const c = (await r.json()) as GTask;
        await supabase.from("tasks").update({ gtask_id: c.id, gtask_updated: c.updated }).eq("id", t.id);
        seen.add(c.id); changed++; continue;
      }
      seen.add(t.gtask_id);
      const rt = rmap.get(t.gtask_id);
      if (!rt || rt.deleted) { // apagada no Google → apaga aqui
        await supabase.from("tasks").delete().eq("id", t.id); changed++; continue;
      }
      if (rt.updated !== t.gtask_updated) { // mudou no Google → o Google ganha
        const p = fromTitle(rt.title), done = rt.status === "completed";
        await supabase.from("tasks").update({ title: p.title.slice(0, 300), priority: p.priority, notes: rt.notes ? rt.notes.slice(0, 2000) : null, due_date: dueIn(rt.due),
          done, done_at: done ? (t.done ? undefined : new Date().toISOString()) : null, gtask_updated: rt.updated }).eq("id", t.id);
        changed++; continue;
      }
      // sem alterações no Google → empurra o que mudou aqui
      const p = fromTitle(rt.title);
      const diff = p.title !== t.title || p.priority !== t.priority || (rt.notes ?? "") !== (t.notes ?? "") || dueIn(rt.due) !== t.due_date || (rt.status === "completed") !== t.done;
      if (diff) {
        const body: Record<string, unknown> = { title: toTitle(t.title, t.priority), notes: t.notes ?? "", due: dueOut(t.due_date), status: t.done ? "completed" : "needsAction" };
        if (!t.done) body.completed = null;
        const c = (await (await g(`/lists/${listId}/tasks/${t.gtask_id}`, { method: "PATCH", body: JSON.stringify(body) })).json()) as GTask;
        await supabase.from("tasks").update({ gtask_updated: c.updated }).eq("id", t.id);
        changed++;
      }
    }
    // novas no Google → criar aqui
    for (const rt of remote) {
      if (seen.has(rt.id) || rt.deleted) continue;
      if (rt.status === "completed") continue; // concluídas antigas não interessam
      const p = fromTitle(rt.title);
      const { data: ex } = await supabase.from("tasks").select("id").eq("owner_id", userId).eq("gtask_id", rt.id).maybeSingle();
      if (ex) continue;
      const { error } = await supabase.from("tasks").insert({ org_id: orgId, owner_id: userId, title: p.title.slice(0, 300), priority: p.priority, notes: rt.notes?.slice(0, 2000) ?? null, due_date: dueIn(rt.due), module: "goals", gtask_id: rt.id, gtask_updated: rt.updated });
      if (!error) changed++;
    }
    await finish(null);
    return { ok: true, connected: true, changed };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Erro ao sincronizar com o Google Tasks.";
    await finish(msg);
    return { ok: false, connected: true, changed: 0, error: msg };
  }
}

/** Apaga no Google a tarefa ligada (melhor esforço), antes de a apagar aqui. */
export async function deleteGoogleTask(supabase: DB, orgId: string, userId: string, gtaskId: string | null) {
  if (!gtaskId) return;
  try {
    const { data: integ } = await supabase.from("integrations").select("tasks_list_id").eq("org_id", orgId).eq("user_id", userId).eq("provider", "google").maybeSingle();
    const token = await googleAccess(supabase, orgId, userId);
    if (!token || !integ?.tasks_list_id) return;
    await fetch(`${API}/lists/${integ.tasks_list_id}/tasks/${gtaskId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  } catch { /* o Google fica à frente; a próxima sincronização trata do resto */ }
}
