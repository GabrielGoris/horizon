import { getIntlLocale, t } from "../../i18n/index.ts";
import { Star, X } from "lucide-react";
import { useEffect } from "react";
import { HorizonRating } from "../HorizonRating";
import { MediaObjectPreview } from "../MediaDossier/MediaObjectPreview";
import { formatAuthorLine } from "../MediaDossier/utils";
import { ReleaseInfo } from "../ReleaseInfo";
import { WatchProviders } from "../WatchProviders";
import { useMangaHint } from "../../hooks/useMediaTypeTag";
import type { MediaPreviewSheetProps } from "./types";
import { getItemWatchSource, getPreviewTypeLabel } from "./utils";

const chipClass = "inline-flex h-6 min-w-0 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 font-mono text-[10px] leading-none text-neutral-400";

export function MediaPreviewSheet({ actions, context, isLoadingDetails = false, item, onClose, showRating = false, watchSource }: MediaPreviewSheetProps) {
  const rating = Number.parseFloat(String(item.rating ?? ""));
  const hasRating = showRating && Number.isFinite(rating) && rating > 0;
  const source = watchSource === undefined ? getItemWatchSource(item) : watchSource;
  const mangaHint = useMangaHint(item);

  useEffect(() => {
    const handleBack = (event: Event) => {
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [onClose]);

  return (
    <div className="animate-dossier-overlay-in fixed inset-0 z-[75] flex justify-end bg-black/80 md:bg-black/75 md:backdrop-blur-[6px]">
      <button type="button" aria-label={t("dossier.fecharPrevia")} className="absolute inset-0 cursor-default" onMouseDown={onClose} />

      <aside role="dialog" aria-modal="true" aria-labelledby="media-preview-title" className="animate-dossier-panel-in relative z-10 flex h-full w-full max-w-[430px] flex-col border-l border-white/10 bg-[#17171a] shadow-[-28px_0_80px_rgba(0,0,0,0.65)]">
        <header className="flex h-[70px] shrink-0 items-center justify-between border-b border-white/10 px-7">
          <div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-noir-gold">
            <span>{t("dossier.previa")}</span>
            <span className="text-neutral-600">-</span>
            <span>{getPreviewTypeLabel(item, mangaHint)}</span>
          </div>
          <button type="button" onClick={onClose} aria-label={t("dossier.fechar")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white">
            <X size={18} />
          </button>
        </header>

        <div className="animate-dossier-content-in flex-1 overflow-y-auto px-7 py-7">
          <MediaObjectPreview item={item} />

          <div className="text-center">
            <h2 id="media-preview-title" className="font-serif text-3xl font-extrabold leading-[1.05] text-white">{item.title}</h2>
            {(item.creator || item.releaseYear) && <p className="mt-3 font-serif text-sm font-bold italic text-noir-gold">{formatAuthorLine(item)}</p>}

            <div className="mx-auto mt-5 flex flex-wrap justify-center gap-2">
              {item.category && <span className={chipClass}><span className="truncate">{item.category}</span></span>}
              {context && <span className={`${chipClass} h-8 font-sans text-xs`}>{context}</span>}
              {hasRating && (
                <span className={chipClass}>
                  <Star size={11} className="fill-noir-gold text-noir-gold" />
                  {rating.toLocaleString(getIntlLocale(), { maximumFractionDigits: 1 })}
                </span>
              )}
            </div>
            <HorizonRating className="mt-4" item={item} />
            {source && <ReleaseInfo className="mt-4" source={source} />}
          </div>

          {item.description ? (
            <p className="mt-7 whitespace-pre-line text-sm leading-6 text-neutral-400">{item.description}</p>
          ) : isLoadingDetails ? (
            <div className="mt-7 flex flex-col gap-2">
              {Array.from({ length: 4 }, (_, index) => <span key={index} className="h-3 animate-pulse rounded bg-white/[0.05]" style={{ width: `${95 - index * 12}%` }} />)}
            </div>
          ) : null}

          {source && <WatchProviders className="mt-7" source={source} />}
        </div>

        <footer className="flex shrink-0 flex-wrap items-center gap-3 border-t border-white/10 px-7 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {actions}
        </footer>
      </aside>
    </div>
  );
}
