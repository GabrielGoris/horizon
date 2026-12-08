import { Check, Image, Loader2, Plus } from "lucide-react";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../../../utils/mediaImages";
import { useLongPress } from "../../../../hooks/useLongPress";
import type { TrendingCardProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

const LABELS = {
  added: t("discover.adicionadaASuaFila"),
  adding: t("discover.adicionando"),
  exists: t("discover.jaEstaNaSuaBiblioteca"),
  idle: t("discover.adicionarNaFila"),
};

export function TrendingCard({ className = "w-32 shrink-0 snap-start sm:w-40", onHold, onOpen, onQuickAdd, state, target }: TrendingCardProps) {
  const hold = useLongPress(() => onHold(target));
  const { cover, releaseYear, title } = target.result;
  const isDone = state === "added" || state === "exists";

  return (
    <div {...hold} className={`group flex select-none [touch-action:pan-x_pan-y] flex-col gap-2 [-webkit-touch-callout:none] ${className}`}>
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-white/[0.04] shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
        <button type="button" onClick={() => onOpen(target)} aria-label={t("discover.seeTitle", { title })} className="block h-full w-full">
          {cover
            ? <img src={resizeTmdbImage(cover, "w342")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={22} /></span>}
        </button>
        <button
          type="button"
          data-card-action
          aria-label={`${LABELS[state]}: ${title}`}
          title={LABELS[state]}
          disabled={state !== "idle"}
          onClick={() => onQuickAdd(target)}
          className={`absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            isDone
              ? "border-noir-gold/50 bg-noir-gold text-black"
              : "border-white/20 bg-black/60 text-white hover:border-noir-gold hover:text-noir-gold disabled:opacity-70"
          }`}
        >
          {state === "adding" ? <Loader2 size={15} className="animate-spin" /> : isDone ? <Check size={15} /> : <Plus size={15} />}
        </button>
      </div>
      <button type="button" onClick={() => onOpen(target)} className="line-clamp-2 text-left text-sm font-semibold leading-tight text-white">{title}</button>
      {releaseYear && <span className="-mt-1 font-mono text-[10px] uppercase tracking-wider text-neutral-500">{releaseYear}</span>}
    </div>
  );
}
