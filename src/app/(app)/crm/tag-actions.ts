"use server";
import { revalidatePath } from "next/cache";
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
