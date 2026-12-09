// Gera src/lib/supabase/database.types.ts a partir da base de dados (esquema p360).
// Uso: SUPABASE_ACCESS_TOKEN=… node scripts/gen-db-types.mjs   (correr depois de cada migração)
import { writeFileSync } from "node:fs";

const ref = process.env.SUPABASE_PROJECT_REF ?? "mkkjfqfgjjkdzqtxcska";
const headers = process.env.SUPABASE_ACCESS_TOKEN ? { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` } : {};
const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/types/typescript?included_schemas=p360`, { headers });
if (!res.ok) throw new Error(`Supabase respondeu ${res.status}: ${await res.text()}`);
const { types } = await res.json();
if (typeof types !== "string" || !types.includes("export type Database")) throw new Error("Resposta sem tipos");
writeFileSync(new URL("../src/lib/supabase/database.types.ts", import.meta.url), `// Gerado a partir da base de dados (esquema p360). Não editar à mão: node scripts/gen-db-types.mjs\n${types}`);
console.log("database.types.ts atualizado");
