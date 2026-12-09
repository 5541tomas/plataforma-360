/**
 * Argumentos das funções da base de dados (supabase.rpc).
 * Em PostgreSQL qualquer argumento de uma função aceita NULL, mas o gerador de tipos do Supabase só o
 * diz quando o argumento tem valor por omissão. `rpcArgs` é o único ponto onde isso se corrige: aceita
 * null em cada argumento e devolve o objeto no formato que o cliente espera.
 */
import type { Database } from "./database.types";

type Fns = Database["p360"]["Functions"];
export type FnName = keyof Fns;
export type RpcArgs<F extends FnName> = { [K in keyof Fns[F]["Args"]]: Fns[F]["Args"][K] | null };

export function rpcArgs<F extends FnName>(_fn: F, args: RpcArgs<F>): Fns[F]["Args"] {
  return args as Fns[F]["Args"];
}
