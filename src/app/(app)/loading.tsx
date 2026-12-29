/** Esqueleto instantâneo enquanto a página carrega (a barra lateral mantém-se) */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="A carregar">
      <div className="flex flex-col gap-2"><div className="h-3 w-24 animate-pulse rounded bg-[#ECECEF]" /><div className="h-8 w-56 animate-pulse rounded-lg bg-[#ECECEF]" /></div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="card !p-4"><div className="h-3 w-16 animate-pulse rounded bg-[#ECECEF]" /><div className="mt-3 h-7 w-20 animate-pulse rounded bg-[#ECECEF]" /></div>)}
      </div>
      <div className="card flex flex-col gap-4 !p-5">
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-3"><div className="h-6 w-6 animate-pulse rounded-full bg-[#ECECEF]" /><div className="h-4 flex-1 animate-pulse rounded bg-[#ECECEF]" style={{ maxWidth: `${85 - i * 9}%` }} /></div>)}
      </div>
    </div>
  );
}
