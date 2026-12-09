import { getIntlLocale, t } from "../../i18n/index.ts";
import { Award, Clock, MessageSquareText, Send, Share2, Star, Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { AppLayout } from "../../components/AppLayout";
import { DeleteMediaDialog } from "../../components/DeleteMediaDialog";
import { MediaDossier } from "../../components/MediaDossier";
import { SupporterGate } from "../../components/SupporterGate";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { useHighlightSignals } from "../../hooks/useHighlightSignals";
import { useMediaEditor } from "../../hooks/useMediaEditor";
import { useMyLibrary } from "../../hooks/useMyLibrary";
import { useSupporter } from "../../hooks/useSupporter";
import { deleteMedia } from "../../services/mediaService";
import type { MediaItem } from "../../types";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import { computeRetrospective, getRetrospectiveYears } from "../../utils/libraryStats";
import type { HighlightReason } from "../../utils/libraryStats";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../utils/mediaImages";
import { CATEGORIES } from "../initialScreen/consts";

const CARD_CLASS = "rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_top_left,rgb(var(--noir-gold)/0.16),transparent_55%),rgba(255,255,255,0.02)] p-6 sm:p-8";

function describeReason(reason: HighlightReason): { icon: ReactNode; label: string } {
  switch (reason.kind) {
    case "review":
      return { icon: <MessageSquareText size={10} />, label: reason.hasVideo ? t("stats.reviewComVideo") : t("stats.voceEscreveuReview") };
    case "recommended":
      return { icon: <Send size={10} />, label: reason.count === 1 ? t("stats.recomendouA1Amigo") : t("stats.recommendedToFriends", { count: reason.count }) };
    case "platinum":
      return { icon: <Trophy size={10} />, label: t("stats.platinou") };
    case "full_completion":
      return { icon: <Award size={10} />, label: t("stats.zerou100") };
    case "extra_hours":
      return { icon: <Clock size={10} />, label: `${reason.hours} h jogadas` };
  }
}

export function RetrospectiveScreen() {
  const { notify } = useToast();
  const { isLoaded, isSupporter } = useSupporter();
  const library = useMyLibrary(isSupporter);
  const signals = useHighlightSignals(isSupporter);
  const years = useMemo(() => getRetrospectiveYears(library.items), [library.items]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const mediaEditor = useMediaEditor();
  const [mediaToDelete, setMediaToDelete] = useState<MediaItem | null>(null);
  const [isDeletingMedia, setIsDeletingMedia] = useState(false);

  const handleDeleteMedia = async () => {
    if (!mediaToDelete) return;
    setIsDeletingMedia(true);
    try {
      await deleteMedia(mediaToDelete);
      mediaEditor.closeMedia();
      setMediaToDelete(null);
      notifyLibraryUpdated();
    } catch (error) {
      notify({ tone: "error", title: t("stats.naoFoiPossivelRemover"), message: error instanceof Error ? error.message : t("stats.tenteNovamente") });
    } finally {
      setIsDeletingMedia(false);
    }
  };
  const year = selectedYear ?? years.find((candidate) => candidate === new Date().getFullYear()) ?? years[0] ?? new Date().getFullYear();
  const retrospective = useMemo(() => computeRetrospective(library.items, year, signals), [library.items, year, signals]);
  const { highlights, stats } = retrospective;
  const typeEntries = CATEGORIES.map((category) => ({ category, count: stats.byType[category.id].completed })).filter((entry) => entry.count > 0);
  const topGenre = stats.topGenres[0];

  const share = async () => {
    const lines = [
      t("stats.shareSummary", { count: stats.totalCompleted, year }),
      ...typeEntries.map((entry) => `${entry.category.plural}: ${entry.count}`),
      topGenre ? t("stats.favoriteGenre", { genre: topGenre.genre }) : "",
      highlights[0] ? t("stats.favoriteOfYear", { title: highlights[0].item.title }) : "",
    ].filter(Boolean);
    const text = lines.join("\n");

    try {
      if (navigator.share) await navigator.share({ text, title: t("stats.retrospectiveYear", { year }) });
      else {
        await navigator.clipboard.writeText(text);
        notify({ tone: "success", title: t("stats.copiado"), message: t("stats.oResumoFoiCopiadoPara") });
      }
    } catch {
      return;
    }
  };

  return (
    <AppLayout title={t("stats.retrospectiva")}>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-extrabold text-white">{t("stats.retrospectiva")}</h1>
          <p className="mt-1 text-sm text-neutral-500">{t("stats.oSeuAnoNaEstante")}</p>
        </div>
        {isSupporter && stats.totalCompleted > 0 && (
          <button type="button" onClick={() => void share()} className="flex h-10 items-center gap-2 rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-noir-champagne hover:bg-noir-gold/20">
            <Share2 size={14} /> {t("stats.share")}
          </button>
        )}
      </div>

      {!isLoaded ? null : !isSupporter ? (
        <SupporterGate title={t("stats.retrospectivaParaApoiadores")} description={t("stats.vejaOResumoDoSeu")} />
      ) : library.status === "loading" ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white/[0.03]" />
      ) : library.status === "error" ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("stats.naoFoiPossivelCarregarSua")}</p>
      ) : years.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("stats.concluaObrasParaMontarSua")}</p>
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
          <div data-horizontal-scroll className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {years.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSelectedYear(option)}
                className={`h-9 shrink-0 rounded-lg border px-4 font-mono text-xs font-bold transition ${option === year ? "border-noir-gold/40 bg-noir-gold/10 text-noir-champagne" : "border-white/10 text-neutral-500 hover:text-white"}`}
              >
                {option}
              </button>
            ))}
          </div>

          <section className={CARD_CLASS}>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-noir-gold">{t("stats.yourYear", { year })}</p>
            <p className="mt-4 font-serif text-6xl font-extrabold text-white">{stats.totalCompleted}</p>
            <p className="mt-2 text-lg text-neutral-300">{stats.totalCompleted === 1 ? t("stats.obraConcluida") : t("stats.obrasConcluidas")}</p>
            {typeEntries.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {typeEntries.map(({ category, count }) => (
                  <span key={category.id} className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-neutral-200">
                    <span className="text-noir-gold">{category.icon}</span>{count} {category.plural.toLowerCase()}
                  </span>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            {retrospective.busiestMonth && (
              <section className={CARD_CLASS}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">{t("stats.mesMaisAnimado")}</p>
                <p className="mt-3 font-serif text-3xl font-extrabold capitalize text-white">{new Date(2026, retrospective.busiestMonth.month - 1, 1).toLocaleDateString(getIntlLocale(), { month: "long" })}</p>
                <p className="mt-1 text-sm text-neutral-400">{t("stats.completedCount", { count: retrospective.busiestMonth.count })}</p>
              </section>
            )}
            {topGenre && (
              <section className={CARD_CLASS}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">{t("stats.generoDoAno")}</p>
                <p className="mt-3 font-serif text-3xl font-extrabold text-white">{topGenre.genre}</p>
                <p className="mt-1 text-sm text-neutral-400">{t("stats.titlesCount", { count: topGenre.count })}</p>
              </section>
            )}
            {(stats.hoursPlayed > 0 || stats.pagesRead > 0 || stats.minutesWatched > 0 || stats.episodes > 0) && (
              <section className={`${CARD_CLASS} sm:col-span-2`}>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">{t("stats.emNumeros")}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {[
                    { label: t("stats.horasDeFilmes"), value: Math.round(stats.minutesWatched / 60) },
                    { label: t("stats.episodios"), value: stats.episodes },
                    { label: t("stats.horasDeJogo"), value: stats.hoursPlayed },
                    { label: t("stats.paginas"), value: stats.pagesRead },
                  ].filter((entry) => entry.value > 0).map((entry) => (
                    <div key={entry.label}>
                      <p className="font-serif text-3xl font-extrabold text-white">{entry.value.toLocaleString(getIntlLocale())}</p>
                      <p className="text-xs text-neutral-500">{entry.label}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {highlights.length > 0 && (
            <section className={CARD_CLASS}>
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">{t("stats.asQueMaisMarcaram")}</p>
              <ol className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {highlights.map(({ item, reasons }, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => void mediaEditor.openMedia({ id: item.id })}
                      className="group flex w-full flex-col gap-2 text-left transition-transform hover:-translate-y-0.5"
                    >
                      <span className="relative block aspect-[2/3] overflow-hidden bg-white/[0.04] shadow-lg shadow-black/40 ring-1 ring-white/5 transition group-hover:ring-noir-gold/50">
                        {item.cover && <img src={resizeTmdbImage(item.cover, "w342")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />}
                        <span className="absolute left-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 font-mono text-[10px] font-bold text-noir-champagne">{index + 1}</span>
                      </span>
                      <span className="line-clamp-2 text-xs font-semibold text-white transition-colors group-hover:text-noir-champagne">{item.title}</span>
                      {Number.parseFloat(item.rating) > 0 && (
                        <span className="flex items-center gap-1 font-mono text-[10px] text-noir-champagne"><Star size={10} className="fill-noir-gold text-noir-gold" />{item.rating}</span>
                      )}
                      {reasons.slice(0, 2).map((reason) => {
                        const { icon, label } = describeReason(reason);
                        return <span key={reason.kind} className="flex items-center gap-1 text-[10px] leading-tight text-neutral-400"><span className="shrink-0 text-noir-gold">{icon}</span>{label}</span>;
                      })}
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}

      {mediaEditor.selectedMedia && (
        <MediaDossier
          item={mediaEditor.selectedMedia}
          onClose={mediaEditor.closeMedia}
          onComplete={mediaEditor.handleCompleteMedia}
          onDelete={setMediaToDelete}
          onDetailsChange={mediaEditor.handleUpdateMediaDetails}
          onMetaChange={mediaEditor.handleUpdateMediaMeta}
          onRatingChange={mediaEditor.handleUpdateMediaRating}
          onStatusChange={mediaEditor.handleUpdateMediaStatus}
          onSaveAudiovisualCompletion={mediaEditor.handleSaveAudiovisualCompletion}
          onSaveBookCompletion={mediaEditor.handleSaveBookCompletion}
          onSaveGameCompletion={mediaEditor.handleSaveGameCompletion}
        />
      )}

      {mediaToDelete && (
        <DeleteMediaDialog
          item={mediaToDelete}
          isDeleting={isDeletingMedia}
          onCancel={() => { if (!isDeletingMedia) setMediaToDelete(null); }}
          onConfirm={handleDeleteMedia}
        />
      )}
    </AppLayout>
  );
}
