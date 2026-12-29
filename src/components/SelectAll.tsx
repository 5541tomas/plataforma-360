"use client";
/** Marca ou desmarca todas as caixas de seleção ligadas ao formulário «bulk» */
export function SelectAll() {
  return (
    <label className="ml-auto flex items-center gap-1.5 text-muted">
      <input type="checkbox" className="h-4 w-4" aria-label="Selecionar todos os contactos da lista"
        onChange={(e) => document.querySelectorAll<HTMLInputElement>('input[type="checkbox"][name="ids"]').forEach((c) => { c.checked = e.target.checked; })} />
      <span>Selecionar todos</span>
    </label>
  );
}
