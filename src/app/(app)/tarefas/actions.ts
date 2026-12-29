"use server";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getContext } from "@/lib/context";
import { deleteGoogleTask, syncGoogleTasks } from "@/lib/google-tasks";

/** Empurra a alteração para o Google Tasks depois de responder ao utilizador */
function pushToGoogle(orgId: string, userId: string) {
  after(async () => { try { await syncGoogleTasks(await createClient(), orgId, userId, { force: true }); } catch { /* sem ligação */ } });
}
export async function syncTasksNow() {
  const ctx = await getContext();
  const r = await syncGoogleTasks(await createClient(), ctx.org.id, ctx.userId);
  if (r.changed) refresh();
  return r;
}
function refresh() { revalidatePath("/tarefas"); revalidatePath("/"); revalidatePath("/objetivos"); revalidatePath("/crm"); }
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

type Repeat = "daily" | "weekly" | "monthly";
const nextDate = (iso: string, r: Repeat) => {
  const d = new Date(iso + "T12:00:00Z");
  if (r === "daily") d.setUTCDate(d.getUTCDate() + 1); else if (r === "weekly") d.setUTCDate(d.getUTCDate() + 7); else d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString().slice(0, 10);
};

export async function setTaskDone(id: string, done: boolean) {
  const ctx = await getContext();
  const supabase = await createClient();
  const { data: t, error } = await supabase.from("tasks").update({ done, done_at: done ? new Date().toISOString() : null }).eq("id", id)
    .select("org_id, title, due_date, priority, module, deal_id, key_result_id, repeat, notes").single();
  if (error) return { ok: false as const, error: error.message };
  if (done && t.repeat) {
    const base = t.due_date && t.due_date > new Date().toISOString().slice(0, 10) ? t.due_date : new Date().toISOString().slice(0, 10);
    await supabase.from("tasks").insert({ org_id: t.org_id, title: t.title, due_date: nextDate(base, t.repeat as Repeat), priority: t.priority, module: t.module, deal_id: t.deal_id, key_result_id: t.key_result_id, repeat: t.repeat, notes: t.notes });
  }
  refresh(); pushToGoogle(ctx.org.id, ctx.userId);
  return { ok: true as const };
}

export async function addTask(input: { title: string; due_date: string | null; priority: number; repeat?: string | null; module?: "goals" | "crm" }) {
  const ctx = await getContext();
  const title = input.title.trim();
  if (!title) return { ok: false as const, error: "Escreve o título." };
  const supabase = await createClient();
  const { data, error } = await supabase.from("tasks").insert({
    org_id: ctx.org.id, title: title.slice(0, 300), due_date: isDate(input.due_date) ? input.due_date : null,
    priority: input.priority === 1 ? 1 : 0, repeat: input.repeat === "daily" || input.repeat === "weekly" || input.repeat === "monthly" ? input.repeat : null, module: input.module ?? "goals",
  }).select("id").single();
  if (error) return { ok: false as const, error: error.message };
  refresh(); pushToGoogle(ctx.org.id, ctx.userId);
  return { ok: true as const, id: data.id };
}

export async function editTask(id: string, patch: { title?: string; due_date?: string | null; priority?: number; notes?: string | null; repeat?: string | null }) {
  const ctx = await getContext();
  const upd: { title?: string; due_date?: string | null; priority?: number; notes?: string | null; repeat?: "daily" | "weekly" | "monthly" | null } = {};
  if (patch.title !== undefined) { const t = patch.title.trim(); if (!t) return { ok: false as const, error: "Título vazio." }; upd.title = t.slice(0, 300); }
  if (patch.due_date !== undefined) upd.due_date = isDate(patch.due_date) ? patch.due_date : null;
  if (patch.priority !== undefined) upd.priority = patch.priority === 1 ? 1 : 0;
  if (patch.notes !== undefined) upd.notes = patch.notes ? patch.notes.slice(0, 2000) : null;
  if (patch.repeat !== undefined) upd.repeat = patch.repeat === "daily" || patch.repeat === "weekly" || patch.repeat === "monthly" ? patch.repeat : null;
  const supabase = await createClient();
  const { error } = await supabase.from("tasks").update(upd).eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  refresh(); pushToGoogle(ctx.org.id, ctx.userId);
  return { ok: true as const };
}

export async function removeTask(id: string) {
  const ctx = await getContext();
  const supabase = await createClient();
  const { data: cur } = await supabase.from("tasks").select("gtask_id, owner_id").eq("id", id).maybeSingle();
  if (cur?.gtask_id && cur.owner_id === ctx.userId) await deleteGoogleTask(supabase, ctx.org.id, ctx.userId, cur.gtask_id);
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return { ok: false as const, error: error.message };
  refresh();
  return { ok: true as const };
}
