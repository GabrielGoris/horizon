import { Check, ChevronDown, Pencil, Send, Trash2, X } from "lucide-react";
import { lazy, Suspense, useMemo, useState } from "react";
import { useConfirmUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { getGamePlatformOption } from "../../consts/gamePlatforms";
import { RatingStars } from "../RatingStars";
import { getMediaStatusLabel, getMediaStatusOptions } from "../../consts/mediaStatus";
import { GamePlatformSelect } from "../GamePlatformSelect";
import { HorizonRating } from "../HorizonRating";
import { CompletionArtifacts } from "./CompletionArtifacts";
import { DossierEditForm } from "./DossierEditForm";
import { DossierFacts } from "./DossierFacts";
import { MediaObjectPreview } from "./MediaObjectPreview";
import { RecommendedBy } from "./RecommendedBy";
import { ReviewSection } from "./ReviewSection";
import { ReleaseInfo } from "../ReleaseInfo";
import { WatchProviders } from "../WatchProviders";
import { SeasonCompletionTimeline } from "./SeasonCompletionTimeline";
import { typeLabels } from "./consts";
import { getMediaTypeTag } from "../../utils/mediaTypeLabel";
import { useMangaHint } from "../../hooks/useMediaTypeTag";
import type { MediaDossierProps } from "./types";
import { formatAuthorLine, formatDateInput, getInitialWatchedDate, getNumericRating } from "./utils";
import { t } from "../../i18n/index.ts";

const RecommendDialog = lazy(() => import("../RecommendDialog").then((module) => ({ default: module.RecommendDialog })));

export function MediaDossier({
  item,
  onClose: discard,
  onComplete,
  onDelete,
  onDetailsChange,
  onMetaChange,
  onRatingChange,
  onStatusChange,
  onSaveAudiovisualCompletion,
  onSaveBookCompletion,
  onSaveGameCompletion,
  showDeleteAction = true,
}: MediaDossierProps) {
  const requestDiscard = useConfirmUnsavedChanges();
  const onClose = () => requestDiscard(discard);
  const [isEditing, setIsEditing] = useState(false);
  const [isStatusMenuOpen, setIsStatusMenuOpen] = useState(false);
  const [isRecommending, setIsRecommending] = useState(false);
  const [droppedGameDate, setDroppedGameDate] = useState(() => getInitialWatchedDate(item));
  const hasSeriesStructure = item.media_format === "series"
    || Number(item.season_count) > 0
    || Number(item.episode_count) > 0;
  const isSeries = (item.type === "movies" || item.type === "animes") && hasSeriesStructure;
  const mangaHint = useMangaHint(item);
  const mediaDisplayType = item.type === "animes"
    ? "Anime"
    : isSeries
      ? t("dossier.serie")
      : item.type === "movies"
        ? t("mediaType.movie")
        : item.type === "games"
          ? t("mediaType.game")
          : getMediaTypeTag(item, mangaHint);
  const { media_format: watchFormat, releaseYear: watchYear, title: watchTitle, type: watchType } = item;
  const watchSource = useMemo(() => (watchType === "movies" || watchType === "animes"
    ? { mediaFormat: watchFormat ?? undefined, releaseYear: String(watchYear ?? ""), title: watchTitle, type: watchType }
    : null), [watchFormat, watchTitle, watchType, watchYear]);
  const category = item.category || (item.type === "games" ? typeLabels[item.type] : item.meta || typeLabels[item.type]);
  const isComplete = item.status === "complete";
  const canRate = item.status === "dropped" || item.status === "incomplete";
  const gamePlatform = item.type === "games" ? getGamePlatformOption(item.meta) : null;
  const platformValue = gamePlatform?.label ?? item.meta ?? "";
  const progressPercentage = item.progress
    ? Math.min(100, Math.round((item.progress.current / item.progress.total) * 100))
    : 0;
  const chipClass = "inline-flex h-6 min-w-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-3 font-mono text-[10px] leading-none text-neutral-400";
  const statusMediaFormat = item.type === "movies"
    ? hasSeriesStructure ? "series" : "movie"
    : item.media_format;
  const statusOptions = getMediaStatusOptions(item.type, statusMediaFormat);
  const shouldShowGamePlayedDate = item.type === "games" && (item.status === "dropped" || item.status === "incomplete");

  const saveDroppedGameDate = async () => {
    const finishedAt = formatDateInput(droppedGameDate);
    setDroppedGameDate(finishedAt);

    await onSaveGameCompletion(item, {
      finishedAt,
      rating: getNumericRating(item.rating) > 0 ? getNumericRating(item.rating).toFixed(1) : "",
      hoursPlayed: String(item.hours_played ?? ""),
      completionType: item.completion_type || "Campanha",
    });
  };

  return (
    <div className="animate-dossier-overlay-in fixed inset-0 z-50 flex justify-end bg-black/80 md:bg-black/75 md:backdrop-blur-[6px]">
      <button
        type="button"
        aria-label={t("dossier.fecharDossie")}
        className="absolute inset-0 cursor-default"
        onMouseDown={onClose}
      />

      <aside className="animate-dossier-panel-in relative z-10 flex h-full w-full max-w-[430px] flex-col border-l border-white/10 bg-[#17171a] shadow-[-28px_0_80px_rgba(0,0,0,0.65)]">
        <header className="flex h-[70px] items-center justify-between border-b border-white/10 px-7">
          <div className="flex items-center gap-2 font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-noir-gold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{t("dossier.dossie")}</span>
            <span className="text-neutral-600">-</span>
            <span>{mediaDisplayType}</span>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsRecommending(true)}
                aria-label={t("dossier.recomendarParaAmigos")}
                title={t("dossier.recomendarParaAmigos")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-noir-gold/30 hover:text-noir-champagne"
              >
                <Send size={15} />
              </button>
            )}
            {!isEditing && (
              <button
                type="button"
                onClick={() => requestDiscard(() => setIsEditing(true))}
                aria-label={t("dossier.editarInformacoes")}
                title={t("dossier.editarInformacoes")}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-noir-gold/30 hover:text-noir-champagne"
              >
                <Pencil size={15} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t("dossier.fechar")}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </header>

        {isEditing ? (
          <DossierEditForm
            item={item}
            onCancel={() => setIsEditing(false)}
            onSave={async (details) => {
              await onDetailsChange(item, details);
              setIsEditing(false);
            }}
          />
        ) : (
          <>
            <div className="animate-dossier-content-in flex-1 overflow-y-auto px-7 py-7">
              <MediaObjectPreview item={item} />

              <div className="text-center">
                <h2 className="font-serif text-3xl font-extrabold leading-[1.05] text-white">
                  {item.title}
                </h2>
                <p className="mt-3 font-serif text-sm font-bold italic text-noir-gold">
                  {formatAuthorLine(item)}
                </p>

                <div className={`mx-auto mt-5 gap-2 ${item.type === "games" ? "grid w-full max-w-[360px] grid-cols-3" : "flex flex-wrap justify-center"}`}>
                  <span className={chipClass} title={category}>
                    <span className="truncate">{category}</span>
                  </span>
                  {item.type === "games" && <GamePlatformSelect value={platformValue} onChange={(value) => void onMetaChange(item, value)} />}
                  <div className={`relative ${chipClass} px-0`}>
                    <button
                      type="button"
                      aria-label={t("dossier.alterarStatusDaObra")}
                      aria-expanded={isStatusMenuOpen}
                      onClick={() => setIsStatusMenuOpen((current) => !current)}
                      className="flex h-full w-full items-center justify-center truncate rounded-full pl-2 pr-5 font-mono text-[9px] leading-none text-neutral-400 transition-colors hover:text-noir-champagne md:pl-3 md:pr-6 md:text-[10px]"
                    >
                      {getMediaStatusLabel(item.status, item.type)}
                    </button>
                    <ChevronDown size={10} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500" />
                    {isStatusMenuOpen && (
                      <div className="absolute left-1/2 top-[calc(100%+0.5rem)] z-30 w-44 -translate-x-1/2 overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e] p-1 shadow-2xl shadow-black/70">
                        {statusOptions.map((statusOption) => (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() => {
                              setIsStatusMenuOpen(false);
                              void onStatusChange(item, statusOption);
                            }}
                            className={`flex w-full rounded-lg px-3 py-2 text-left font-mono text-[10px] uppercase tracking-wide transition ${item.status === statusOption ? "bg-noir-gold/15 text-noir-champagne" : "text-neutral-400 hover:bg-white/[0.05] hover:text-white"}`}
                          >
                            {getMediaStatusLabel(statusOption, item.type)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <HorizonRating className="mt-4" item={item} refreshKey={item.rating} />
                {watchSource && <ReleaseInfo className="mt-4" source={watchSource} />}
              </div>

              <DossierFacts item={item} mediaDisplayType={mediaDisplayType} />

              <RecommendedBy mediaItemId={item.id} />

              {watchSource && (
                <WatchProviders
                  className="mt-6"
                  source={watchSource}
                />
              )}

              {isSeries && <SeasonCompletionTimeline item={item} />}

              {canRate && (
                <section className="mt-6 rounded-xl border border-white/10 bg-white/[0.025] p-5">
                  {shouldShowGamePlayedDate && (
                    <label className="mb-5 flex flex-col gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                      {t("dossier.dataEmQueJogou")}
                      <input
                        value={droppedGameDate}
                        onChange={(event) => setDroppedGameDate(formatDateInput(event.target.value))}
                        onBlur={() => void saveDroppedGameDate()}
                        placeholder={t("dossier.ex2026Ou0607")}
                        inputMode="numeric"
                        className="h-11 rounded-lg border border-white/10 bg-black/20 px-3 text-sm font-bold normal-case tracking-normal text-white outline-none transition focus:border-noir-gold"
                      />
                    </label>
                  )}
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                      {t("dossier.suaNota")}
                    </span>
                    <span className="font-mono text-xs font-bold text-noir-champagne">
                      {getNumericRating(item.rating) > 0 ? getNumericRating(item.rating).toFixed(1) : t("dossier.semNota")}
                    </span>
                  </div>
                  <RatingStars
                    value={getNumericRating(item.rating)}
                    onChange={() => undefined}
                    onCommit={(rating) => onRatingChange(item, rating > 0 ? rating.toFixed(1) : "")}
                    size={19}
                    emptyClassName="text-white/20"
                    filledClassName="fill-noir-gold text-noir-gold"
                  />
                </section>
              )}

              <ReviewSection mediaItemId={item.id} />

              <div className="my-8 h-px bg-white/10" />

              <section>
                <p className="mb-4 font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-600">
                  {t("dossier.resumoArquivo")}
                </p>
                <p className="text-sm leading-7 text-neutral-200">
                  {item.description || t("dossier.nenhumaSinopseCadastradaParaEsta")}
                </p>
              </section>

              {item.progress && (
                <section className="mt-8 rounded-xl border border-white/10 bg-white/[0.025] p-5">
                  <div className="mb-4 flex items-center justify-between gap-4">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">
                      Acompanhamento
                    </span>
                    <span className="font-mono text-xs font-bold text-noir-champagne">
                      {item.progress.current} / {item.progress.total}
                      <span className="ml-1 text-[10px] font-normal uppercase text-neutral-500">
                        {item.progress.unit}
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-noir-gold to-noir-champagne"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </section>
              )}

              <CompletionArtifacts
                item={item}
                onSaveAudiovisualCompletion={onSaveAudiovisualCompletion}
                onSaveBookCompletion={onSaveBookCompletion}
                onSaveGameCompletion={onSaveGameCompletion}
              />
            </div>

            <footer className="flex items-center gap-3 border-t border-white/10 p-5">
              <button
                type="button"
                onClick={() => onComplete(item)}
                disabled={isComplete}
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-noir-gold px-4 font-mono text-xs font-bold uppercase tracking-wide text-black transition-colors hover:bg-noir-champagne disabled:cursor-not-allowed disabled:bg-white/[0.06] disabled:text-neutral-500"
              >
                <Check size={16} />
                {isComplete ? t("dossier.obraFinalizada") : t("dossier.concluirObra")}
              </button>

              {showDeleteAction && (
                <button
                  type="button"
                  onClick={() => onDelete(item)}
                  aria-label={t("dossier.excluirObra")}
                  className="flex h-11 w-12 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-400 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-300"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </footer>
          </>
        )}
      </aside>
      {isRecommending && (
        <Suspense fallback={null}>
          <RecommendDialog item={item} onClose={() => setIsRecommending(false)} />
        </Suspense>
      )}
    </div>
  );
}
