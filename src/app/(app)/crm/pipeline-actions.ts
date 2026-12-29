"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";

type DB = Awaited<ReturnType<typeof createClient>>;
const back = (p: string, msg?: string) => redirect(`/crm?p=${p}${msg ? `&erro=${encodeURIComponent(msg)}` : ""}`);

/** Reordena as etapas: abertas por ordem, depois Ganho, depois Perdido */
async function normalize(supabase: DB, pipelineId: string, order?: string[]) {
  const { data } = await supabase.from("stages").select("id, is_won, is_lost, position").eq("pipeline_id", pipelineId).order("position");
  const all = data ?? [];
  const open = all.filter((s) => !s.is_won && !s.is_lost);
  const ids = order ? order.filter((id) => open.some((s) => s.id === id)) : open.map((s) => s.id);
  const seq = [...ids, ...all.filter((s) => s.is_won).map((s) => s.id), ...all.filter((s) => s.is_lost).map((s) => s.id)];
  const n = Math.max(1, ids.length + 1);
  for (let i = 0; i < seq.length; i++) {
    const s = all.find((x) => x.id === seq[i])!;
    const upd: { position: number; probability?: number } = { position: i };
    if (s.is_won) upd.probability = 100; else if (s.is_lost) upd.probability = 0;
    if (s.position !== i || upd.probability !== undefined) await supabase.from("stages").update(upd).eq("id", s.id);
  }
  void n;
}

export async function renamePipeline(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("id")), name = String(fd.get("name") ?? "").trim().slice(0, 60);
  if (!name) return back(id, "Escreve o nome do pipeline.");
  const supabase = await createClient();
  await supabase.from("pipelines").update({ name }).eq("id", id).eq("org_id", ctx.org.id);
  revalidatePath("/crm"); back(id);
}

export async function deletePipeline(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("id"));
  const supabase = await createClient();
  const { data: pipes } = await supabase.from("pipelines").select("id").eq("org_id", ctx.org.id).order("position");
  if ((pipes?.length ?? 0) <= 1) return back(id, "Tem de existir pelo menos um pipeline.");
  const { count } = await supabase.from("deals").select("id", { count: "exact", head: true }).eq("pipeline_id", id);
  if (count) return back(id, `Este pipeline tem ${count} negócio(s). Move-os ou apaga-os primeiro.`);
  await supabase.from("stages").delete().eq("pipeline_id", id);
  const { error } = await supabase.from("pipelines").delete().eq("id", id).eq("org_id", ctx.org.id);
  if (error) return back(id, error.message);
  revalidatePath("/crm");
  redirect(`/crm?p=${pipes!.find((p) => p.id !== id)!.id}`);
}

export async function addStage(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const pid = String(fd.get("pipeline_id")), name = String(fd.get("name") ?? "").trim().slice(0, 40);
  if (!name) return back(pid, "Escreve o nome da etapa.");
  const supabase = await createClient();
  const { data: st } = await supabase.from("stages").select("id, is_won, is_lost, position").eq("pipeline_id", pid).order("position");
  const open = (st ?? []).filter((s) => !s.is_won && !s.is_lost);
  const { data: created, error } = await supabase.from("stages").insert({ org_id: ctx.org.id, pipeline_id: pid, name, position: 999, probability: 50 }).select("id").single();
  if (error || !created) return back(pid, error?.message ?? "Não consegui criar a etapa.");
  await normalize(supabase, pid, [...open.map((s) => s.id), created.id]);
  revalidatePath("/crm"); back(pid);
}

export async function updateStage(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("id")), pid = String(fd.get("pipeline_id")), name = String(fd.get("name") ?? "").trim().slice(0, 40);
  const prob = Math.min(100, Math.max(0, Math.round(Number(fd.get("probability")) || 0)));
  if (!name) return back(pid, "O nome da etapa não pode ficar vazio.");
  const supabase = await createClient();
  const { data: s } = await supabase.from("stages").select("is_won, is_lost").eq("id", id).eq("org_id", ctx.org.id).maybeSingle();
  await supabase.from("stages").update(s?.is_won || s?.is_lost ? { name } : { name, probability: prob }).eq("id", id).eq("org_id", ctx.org.id);
  revalidatePath("/crm"); back(pid);
}

export async function moveStage(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("id")), pid = String(fd.get("pipeline_id")), dir = fd.get("dir") === "up" ? -1 : 1;
  const supabase = await createClient();
  const { data: st } = await supabase.from("stages").select("id, is_won, is_lost").eq("pipeline_id", pid).eq("org_id", ctx.org.id).order("position");
  const open = (st ?? []).filter((s) => !s.is_won && !s.is_lost).map((s) => s.id);
  const i = open.indexOf(id), j = i + dir;
  if (i < 0 || j < 0 || j >= open.length) return back(pid);
  [open[i], open[j]] = [open[j], open[i]];
  await normalize(supabase, pid, open);
  revalidatePath("/crm"); back(pid);
}

export async function deleteStage(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const id = String(fd.get("id")), pid = String(fd.get("pipeline_id"));
  const supabase = await createClient();
  const { data: s } = await supabase.from("stages").select("is_won, is_lost").eq("id", id).eq("org_id", ctx.org.id).maybeSingle();
  if (!s || s.is_won || s.is_lost) return back(pid, "As etapas Ganho e Perdido não se apagam.");
  const { count } = await supabase.from("deals").select("id", { count: "exact", head: true }).eq("stage_id", id);
  if (count) return back(pid, `A etapa tem ${count} negócio(s). Move-os para outra etapa primeiro.`);
  await supabase.from("stages").delete().eq("id", id).eq("org_id", ctx.org.id);
  await normalize(supabase, pid);
  revalidatePath("/crm"); back(pid);
}
