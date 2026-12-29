import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Access = "none" | "read" | "write";
export type Module = "goals" | "finance" | "crm";

export type AppContext = {
  userId: string;
  email: string;
  name: string;
  org: { id: string; name: string };
  role: "owner" | "admin" | "member";
  perms: Record<Module, Access>;
};

/** Utilizador autenticado + organização ativa + permissões. Redireciona se faltar algo. */
export const getContext = cache(async (): Promise<AppContext> => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims?.sub) redirect("/login");
  const userId = claims.sub, email = typeof claims.email === "string" ? claims.email : "";

  // membro e perfil em paralelo (antes eram 3 viagens seguidas à base de dados)
  const [{ data: member }, { data: profile }] = await Promise.all([
    supabase.from("members").select("role, perm_goals, perm_finance, perm_crm, organizations(id, name)")
      .eq("user_id", userId).order("created_at").limit(1).maybeSingle(),
    supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
  ]);
  if (!member) redirect("/onboarding");
  const org = member.organizations;
  return {
    userId,
    email,
    name: profile?.full_name ?? email,
    org,
    role: member.role,
    perms: { goals: member.perm_goals, finance: member.perm_finance, crm: member.perm_crm },
  };
});

export async function requireModule(module: Module, level: "read" | "write" = "read") {
  const ctx = await getContext();
  const a = ctx.perms[module];
  if (a === "none" || (level === "write" && a !== "write")) redirect("/");
  return ctx;
}

export const canWrite = (ctx: AppContext, m: Module) => ctx.perms[m] === "write";
export const canRead = (ctx: AppContext, m: Module) => ctx.perms[m] !== "none";
