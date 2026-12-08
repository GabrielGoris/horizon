import { getIntlLocale, t } from "../../i18n/index.ts";
import { BookOpen, CheckCircle2, Clock, Film, Gamepad2, Library, Star, Tv } from "lucide-react";
import { useMemo } from "react";
import { AppLayout } from "../../components/AppLayout";
import { SupporterGate } from "../../components/SupporterGate";
import { useHighlightSignals } from "../../hooks/useHighlightSignals";
import { useMyLibrary } from "../../hooks/useMyLibrary";
import { useSupporter } from "../../hooks/useSupporter";
import { computeLibraryStats } from "../../utils/libraryStats";
import { CATEGORIES } from "../initialScreen/consts";
import { BarList } from "./components/BarList";
import { StatTile } from "./components/StatTile";

function formatHours(minutes: number) {
  return `${Math.round(minutes / 60).toLocaleString(getIntlLocale())} h`;
}

export function StatsScreen() {
  const { isLoaded, isSupporter } = useSupporter();
  const library = useMyLibrary(isSupporter);
  const signals = useHighlightSignals(isSupporter);
  const stats = useMemo(() => computeLibraryStats(library.items, signals), [library.items, signals]);

  return (
    <AppLayout title={t("stats.estatisticas")}>
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">{t("stats.estatisticas")}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t("stats.osNumerosDaSuaEstante")}</p>
      </div>

      {!isLoaded ? null : !isSupporter ? (
        <SupporterGate title={t("stats.estatisticasParaApoiadores")} description={t("stats.vejaQuantasObrasVoceConcluiu")} />
      ) : library.status === "loading" ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl bg-white/[0.03]" />)}</div>
      ) : library.status === "error" ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("stats.naoFoiPossivelCarregarSua")}</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon={<Library size={14} />} label={t("stats.obras")} value={stats.total.toLocaleString(getIntlLocale())} />
            <StatTile icon={<CheckCircle2 size={14} />} label={t("stats.concluidas")} value={stats.totalCompleted.toLocaleString(getIntlLocale())} />
            <StatTile icon={<Film size={14} />} label={t("stats.filmesVistos")} value={formatHours(stats.minutesWatched)} hint={t("stats.pelaDuracaoDosFilmesConcluidos")} />
            <StatTile icon={<Tv size={14} />} label={t("stats.episodios2")} value={stats.episodes.toLocaleString(getIntlLocale())} hint={t("stats.deSeriesEAnimesConcluidos")} />
            <StatTile icon={<Gamepad2 size={14} />} label={t("stats.horasDeJogo2")} value={`${stats.hoursPlayed.toLocaleString(getIntlLocale())} h`} />
            <StatTile icon={<BookOpen size={14} />} label={t("stats.paginasLidas")} value={stats.pagesRead.toLocaleString(getIntlLocale())} />
            {CATEGORIES.filter((category) => stats.byType[category.id].averageRating !== null).slice(0, 2).map((category) => (
              <StatTile key={category.id} icon={<Star size={14} />} label={t("stats.averageRatingOf", { category: category.plural })} value={(stats.byType[category.id].averageRating ?? 0).toLocaleString(getIntlLocale())} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <BarList
              title={t("stats.porTipo")}
              emptyMessage={t("stats.nadaPorAquiAinda")}
              items={CATEGORIES.map((category) => ({ label: category.plural, value: stats.byType[category.id].total })).filter((item) => item.value > 0)}
            />
            <BarList
              title={t("stats.concluidasPorAno")}
              emptyMessage={t("stats.concluaObrasParaVerA")}
              items={stats.completedByYear.slice(-8).reverse().map((entry) => ({ label: String(entry.year), value: entry.count }))}
            />
            <BarList
              title={t("stats.generosFavoritos")}
              emptyMessage={t("stats.osGenerosAparecemConformeVoce")}
              items={stats.topGenres.map((entry) => ({ label: entry.genre, value: entry.count }))}
            />
            <section className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5">
              <h2 className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500"><Clock size={12} /> {t("stats.suasMaioresNotas")}</h2>
              {stats.topRated.length === 0 ? (
                <p className="text-sm text-neutral-500">{t("stats.deNotasAsObrasPara")}</p>
              ) : (
                <ol className="flex flex-col gap-3">
                  {stats.topRated.map((item, index) => (
                    <li key={item.id} className="flex items-center gap-3 text-sm">
                      <span className="w-4 font-mono text-xs text-neutral-600">{index + 1}</span>
                      <span className="min-w-0 flex-1 truncate text-neutral-200">{item.title}</span>
                      <span className="flex items-center gap-1 font-mono text-xs text-noir-champagne"><Star size={11} className="fill-noir-gold text-noir-gold" />{item.rating}</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </>
      )}
    </AppLayout>
  );
}
