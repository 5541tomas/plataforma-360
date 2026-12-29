import { addStage, deletePipeline, deleteStage, moveStage, renamePipeline, updateStage } from "./pipeline-actions";

type Stage = { id: string; name: string; probability: number; is_won: boolean; is_lost: boolean };

/** Painel para gerir um pipeline: nome, etapas (nome, probabilidade, ordem) e apagar */
export function PipelineManager({ pipeline, stages, canDelete }: { pipeline: { id: string; name: string }; stages: Stage[]; canDelete: boolean }) {
  const open = stages.filter((s) => !s.is_won && !s.is_lost);
  const fixed = stages.filter((s) => s.is_won || s.is_lost);
  return (
    <details className="group card !p-0 overflow-hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span>Gerir pipeline «{pipeline.name}»</span><span className="text-muted transition group-open:rotate-180">⌄</span>
      </summary>
      <div className="flex flex-col gap-5 border-t border-line p-5">
        <form action={renamePipeline} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="id" value={pipeline.id} />
          <label className="flex min-w-[220px] flex-1 flex-col gap-1.5"><span className="label">Nome do pipeline</span><input name="name" defaultValue={pipeline.name} className="input" required /></label>
          <button className="btn-ghost">Guardar nome</button>
        </form>

        <div className="flex flex-col gap-2">
          <span className="label">Etapas</span>
          {open.map((s, i) => (
            <div key={s.id} className="flex flex-wrap items-center gap-2">
              <form action={updateStage} className="flex flex-1 flex-wrap items-center gap-2">
                <input type="hidden" name="id" value={s.id} /><input type="hidden" name="pipeline_id" value={pipeline.id} />
                <input name="name" defaultValue={s.name} aria-label="Nome da etapa" className="input min-w-[160px] flex-1" required />
                <label className="flex items-center gap-1.5 text-xs text-muted"><input name="probability" type="number" min="0" max="100" defaultValue={s.probability} aria-label="Probabilidade (%)" className="input !w-[76px]" />%</label>
                <button className="btn-ghost">Guardar</button>
              </form>
              <div className="flex gap-1">
                <form action={moveStage}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="pipeline_id" value={pipeline.id} /><input type="hidden" name="dir" value="up" /><button disabled={i === 0} aria-label={`Subir ${s.name}`} className="btn-ghost !px-3 disabled:opacity-30">↑</button></form>
                <form action={moveStage}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="pipeline_id" value={pipeline.id} /><input type="hidden" name="dir" value="down" /><button disabled={i === open.length - 1} aria-label={`Descer ${s.name}`} className="btn-ghost !px-3 disabled:opacity-30">↓</button></form>
                <form action={deleteStage}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="pipeline_id" value={pipeline.id} /><button aria-label={`Apagar ${s.name}`} className="btn-ghost !px-3 text-warn">Apagar</button></form>
              </div>
            </div>
          ))}
          {fixed.map((s) => (
            <div key={s.id} className="flex items-center gap-2 text-sm text-muted"><span className="chip bg-[#F2F2F5]">{s.name}</span><span>etapa final, fixa</span></div>
          ))}
        </div>

        <form action={addStage} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="pipeline_id" value={pipeline.id} />
          <label className="flex min-w-[220px] flex-1 flex-col gap-1.5"><span className="label">Nova etapa</span><input name="name" className="input" placeholder="Ex.: Reunião marcada" required /></label>
          <button className="btn">+ Etapa</button>
        </form>

        {canDelete && (
          <form action={deletePipeline} className="border-t border-line pt-4">
            <input type="hidden" name="id" value={pipeline.id} />
            <button className="text-sm text-warn hover:underline">Apagar este pipeline</button>
            <span className="ml-2 text-xs text-muted">Só é possível se não tiver negócios.</span>
          </form>
        )}
      </div>
    </details>
  );
}
