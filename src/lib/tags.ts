import type { createClient } from "@/lib/supabase/server";
type DB = Awaited<ReturnType<typeof createClient>>;

/** Todas as etiquetas usadas na organização, com contagem (mais usadas primeiro) */
export async function orgTags(supabase: DB, orgId: string) {
  const { data } = await supabase.from("contacts").select("tags").eq("org_id", orgId).limit(3000);
  const n = new Map<string, number>();
  (data ?? []).forEach((c) => (c.tags ?? []).forEach((t) => n.set(t, (n.get(t) ?? 0) + 1)));
  return [...n.entries()].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
