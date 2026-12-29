import { createClient } from "@/lib/supabase/server";
import { getContext } from "@/lib/context";
import { today } from "@/lib/format";
import { PageHeader } from "@/components/ui";
import { GoogleSync } from "./GoogleSync";
import { TaskBoard, type BoardTask } from "./TaskBoard";

export const metadata = { title: "Tarefas" };

export default async function TarefasPage() {
  const ctx = await getContext();
  const supabase = await createClient();
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const { data } = await supabase.from("tasks")
    .select("id, title, done, done_at, due_date, module, deal_id, key_result_id, priority, notes, owner_id, repeat")
    .eq("org_id", ctx.org.id)
    .or(`done.eq.false,done_at.gte.${since}`)
    .order("due_date", { nullsFirst: false }).limit(500);
  const { data: gi } = await supabase.from("integrations").select("refresh_token, tasks_error").eq("org_id", ctx.org.id).eq("user_id", ctx.userId).eq("provider", "google").maybeSingle();
  const rows = data ?? [];
  const dealIds = [...new Set(rows.map((r) => r.deal_id).filter((x): x is string => !!x))];
  const krIds = [...new Set(rows.map((r) => r.key_result_id).filter((x): x is string => !!x))];
  const [{ data: deals }, { data: krs }] = await Promise.all([
    dealIds.length ? supabase.from("deals").select("id, title").in("id", dealIds) : Promise.resolve({ data: [] as { id: string; title: string }[] }),
    krIds.length ? supabase.from("key_results").select("id, label").in("id", krIds) : Promise.resolve({ data: [] as { id: string; label: string }[] }),
  ]);
  const dm = new Map((deals ?? []).map((d) => [d.id, d.title])), km = new Map((krs ?? []).map((k) => [k.id, k.label]));
  const tasks: BoardTask[] = rows.map((r) => ({
    id: r.id, title: r.title, done: r.done, due_date: r.due_date, module: r.module, priority: r.priority, notes: r.notes, repeat: r.repeat,
    deal: r.deal_id ? { id: r.deal_id, title: dm.get(r.deal_id) ?? "Negócio" } : null,
    kr: r.key_result_id ? (km.get(r.key_result_id) ?? "Key Result") : null,
    mine: r.owner_id === ctx.userId,
  }));
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Trabalho" title="Tarefas" />
      <GoogleSync connected={!!gi?.refresh_token} error={gi?.tasks_error ?? null} />
      <TaskBoard initial={tasks} today={today()} />
    </div>
  );
}
