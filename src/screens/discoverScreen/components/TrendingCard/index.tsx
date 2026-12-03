import { Check, Image, Loader2, Plus } from "lucide-react";
import type { TrendingCardProps } from "../../types";

const LABELS = {
  added: "Adicionada à sua fila",
  adding: "Adicionando",
  exists: "Já está na sua biblioteca",
  idle: "Adicionar na fila",
};

export function TrendingCard({ onQuickAdd, state, target }: TrendingCardProps) {
  const { cover, releaseYear, title } = target.result;
  const isDone = state === "added" || state === "exists";

  return (
    <div className="flex w-32 shrink-0 snap-start flex-col gap-2 sm:w-40">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-white/[0.04] shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
        {cover
          ? <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
          : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={22} /></span>}
        <button
          type="button"
          aria-label={`${LABELS[state]}: ${title}`}
          title={LABELS[state]}
          disabled={state !== "idle"}
          onClick={() => onQuickAdd(target)}
          className={`absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            isDone
              ? "border-[#d4af37]/50 bg-[#d4af37] text-black"
              : "border-white/20 bg-black/60 text-white hover:border-[#d4af37] hover:text-[#d4af37] disabled:opacity-70"
          }`}
        >
          {state === "adding" ? <Loader2 size={15} className="animate-spin" /> : isDone ? <Check size={15} /> : <Plus size={15} />}
        </button>
      </div>
      <span className="line-clamp-2 text-sm font-semibold leading-tight text-white">{title}</span>
      {releaseYear && <span className="-mt-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">{releaseYear}</span>}
    </div>
  );
}
