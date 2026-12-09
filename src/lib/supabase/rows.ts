import type { Database } from "./database.types";
/**
 * As vistas da base de dados (v_deals, v_debts…) chegam com todas as colunas anuláveis nos tipos gerados.
 * `withRequired` confirma em tempo de execução que as colunas indicadas vêm preenchidas e devolve a linha
 * com esses campos já sem null — ou null, se faltar algum (a página trata como "não encontrado").
 */
export type Required<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };

const hasAll = <T, K extends keyof T>(row: T, keys: readonly K[]): row is T & Required<T, K> =>
  keys.every((k) => row[k] !== null && row[k] !== undefined);

export function withRequired<T, K extends keyof T>(row: T | null, keys: readonly K[]): Required<T, K> | null {
  return row !== null && hasAll(row, keys) ? row : null;
}

export function allWithRequired<T, K extends keyof T>(rows: readonly T[] | null, keys: readonly K[]): Required<T, K>[] {
  return (rows ?? []).filter((r): r is T & Required<T, K> => hasAll(r, keys));
}

type Tables = Database["p360"]["Tables"];
/** Tipos das linhas por tabela (para construir inserts/updates parciais já tipados) */
export type Row<T extends keyof Tables> = Tables[T]["Row"];
export type Insert<T extends keyof Tables> = Tables[T]["Insert"];
export type Update<T extends keyof Tables> = Tables[T]["Update"];
