"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireModule } from "@/lib/context";

const clean = (t: string) => t.replace(/[,;]/g, " ").replace(/\s+/g, " ").trim().slice(0, 30);

async function save(contactId: string, fn: (tags: string[]) => string[]) {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  const { data: c } = await supabase.from("contacts").select("tags").eq("id", contactId).eq("org_id", ctx.org.id).maybeSingle();
  if (!c) return { ok: false as const, error: "Contacto não encontrado." };
  const next = fn(c.tags ?? []).slice(0, 25);
  const { error } = await supabase.from("contacts").update({ tags: next }).eq("id", contactId).eq("org_id", ctx.org.id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/crm/contactos"); revalidatePath(`/crm/contactos/${contactId}`);
  return { ok: true as const, tags: next };
}

export async function addContactTags(contactId: string, raw: string) {
  const add = raw.split(/[,;\n]/).map(clean).filter(Boolean);
  if (!add.length) return { ok: false as const, error: "Escreve uma etiqueta." };
  return save(contactId, (tags) => {
    const out = [...tags];
    for (const t of add) if (!out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t);
    return out;
  });
}

export async function removeContactTag(contactId: string, tag: string) {
  return save(contactId, (tags) => tags.filter((t) => t !== tag));
}

/** Renomeia ou apaga (to vazio) uma etiqueta em todos os contactos */
export async function renameTagEverywhere(from: string, to: string) {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  const { data } = await supabase.from("contacts").select("id, tags").eq("org_id", ctx.org.id).contains("tags", [from]).limit(2000);
  const target = clean(to);
  for (const c of data ?? []) {
    const next = (c.tags ?? []).filter((t) => t !== from);
    if (target && !next.some((t) => t.toLowerCase() === target.toLowerCase())) next.push(target);
    await supabase.from("contacts").update({ tags: next }).eq("id", c.id);
  }
  revalidatePath("/crm/contactos");
  return { ok: true as const };
}

/** Junta ou tira uma etiqueta a vários contactos de uma vez */
export async function bulkTags(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  const ids = fd.getAll("ids").map(String).filter(Boolean).slice(0, 500);
  const tag = clean(String(fd.get("tag") ?? ""));
  const back = String(fd.get("back") ?? "/crm/contactos");
  const target = back.startsWith("/crm/contactos") ? back : "/crm/contactos";
  if (!ids.length || !tag) return redirect(target);
  const remove = fd.get("mode") === "remove";
  const { data } = await supabase.from("contacts").select("id, tags").eq("org_id", ctx.org.id).in("id", ids);
  for (const c of data ?? []) {
    const cur = c.tags ?? [];
    const next = remove ? cur.filter((t) => t.toLowerCase() !== tag.toLowerCase()) : cur.some((t) => t.toLowerCase() === tag.toLowerCase()) ? cur : [...cur, tag].slice(0, 25);
    if (next.length !== cur.length) await supabase.from("contacts").update({ tags: next }).eq("id", c.id);
  }
  revalidatePath("/crm/contactos");
  redirect(target);
}

/** Guarda os filtros atuais da lista de contactos como vista */
export async function saveView(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const name = String(fd.get("name") ?? "").trim().slice(0, 40);
  const query = String(fd.get("query") ?? "").slice(0, 300);
  if (!name) return redirect(`/crm/contactos${query ? `?${query}` : ""}`);
  const supabase = await createClient();
  await supabase.from("saved_views").insert({ org_id: ctx.org.id, name, query });
  revalidatePath("/crm/contactos");
  redirect(`/crm/contactos${query ? `?${query}` : ""}`);
}

export async function deleteView(fd: FormData) {
  const ctx = await requireModule("crm", "write");
  const supabase = await createClient();
  await supabase.from("saved_views").delete().eq("id", String(fd.get("id"))).eq("org_id", ctx.org.id);
  revalidatePath("/crm/contactos");
  redirect("/crm/contactos");
}
