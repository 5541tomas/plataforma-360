/** Ajudas para colunas jsonb (tipo Json gerado pelo Supabase) sem perder a verificação de tipos */
import type { Json } from "@/lib/supabase/database.types";

export type { Json };
export type JsonObject = { [key: string]: Json | undefined };

export const isJsonObject = (v: unknown): v is JsonObject => typeof v === "object" && v !== null && !Array.isArray(v);

/** Objeto jsonb ou {} */
export const jsonObject = (v: unknown): JsonObject => (isJsonObject(v) ? v : {});
