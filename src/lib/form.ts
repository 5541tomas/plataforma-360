/** Leitura tipada de formulários: os valores chegam como texto e saem já validados */
import { Constants, type Database } from "@/lib/supabase/database.types";

type Enums = Database["p360"]["Enums"];
export type DbEnum<K extends keyof Enums> = Enums[K];
const ENUMS: { readonly [K in keyof Enums]: readonly Enums[K][] } = Constants.p360.Enums;

/** Texto do campo (vazio se não vier) */
export const field = (fd: FormData, name: string): string => {
  const v = fd.get(name);
  return typeof v === "string" ? v : "";
};

/** Um dos valores permitidos; qualquer outra coisa dá o valor por omissão */
export function oneOf<const T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((a) => a === value) ?? fallback;
}

/** Valor de um enum da base de dados, ou null se não for válido */
export function maybeDbEnum<K extends keyof Enums>(value: unknown, name: K): DbEnum<K> | null {
  return ENUMS[name].find((a) => a === value) ?? null;
}

/** Valor de um enum da base de dados (ex.: dbEnum(fd.get("role"), "member_role", "member")) */
export function dbEnum<K extends keyof Enums>(value: unknown, name: K, fallback: DbEnum<K>): DbEnum<K> {
  const allowed = ENUMS[name];
  return allowed.find((a) => a === value) ?? fallback;
}
