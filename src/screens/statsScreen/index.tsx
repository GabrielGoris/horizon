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
  return `${Math.round(minutes / 60).toLocaleString("pt-BR")} h`;
}

export function StatsScreen() {
  const { isLoaded, isSupporter } = useSupporter();
  const library = useMyLibrary(isSupporter);
  const signals = useHighlightSignals(isSupporter);
  const stats = useMemo(() => computeLibraryStats(library.items, signals), [library.items, signals]);

  return (
    <AppLayout title="Estatísticas">
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">Estatísticas</h1>
        <p className="mt-1 text-sm text-neutral-500">Os números da sua estante.</p>
      </div>

      {!isLoaded ? null : !isSupporter ? (
        <SupporterGate title="Estatísticas para apoiadores" description="Veja quantas obras você concluiu, quantas horas jogou e assistiu, quantas páginas leu, suas notas médias e seus gêneros favoritos." />
      ) : library.status === "loading" ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{Array.from({ length: 8 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl bg-white/[0.03]" />)}</div>
      ) : library.status === "error" ? (
        <p className="py-16 text-center text-sm text-neutral-500">Não foi possível carregar sua biblioteca.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon={<Library size={14} />} label="Obras" value={stats.total.toLocaleString("pt-BR")} />
            <StatTile icon={<CheckCircle2 size={14} />} label="Concluídas" value={stats.totalCompleted.toLocaleString("pt-BR")} />
            <StatTile icon={<Film size={14} />} label="Filmes vistos" value={formatHours(stats.minutesWatched)} hint="Pela duração dos filmes concluídos" />
            <StatTile icon={<Tv size={14} />} label="Episódios" value={stats.episodes.toLocaleString("pt-BR")} hint="De séries e animes concluídos" />
            <StatTile icon={<Gamepad2 size={14} />} label="Horas de jogo" value={`${stats.hoursPlayed.toLocaleString("pt-BR")} h`} />
            <StatTile icon={<BookOpen size={14} />} label="Páginas lidas" value={stats.pagesRead.toLocaleString("pt-BR")} />
            {CATEGORIES.filter((category) => stats.byType[category.id].averageRating !== null).slice(0, 2).map((category) => (
              <StatTile key={category.id} icon={<Star size={14} />} label={`Nota média · ${category.plural}`} value={(stats.byType[category.id].averageRating ?? 0).toLocaleString("pt-BR")} />
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <BarList
              title="Por tipo"
              emptyMessage="Nada por aqui ainda."
              items={CATEGORIES.map((category) => ({ label: category.plural, value: stats.byType[category.id].total })).filter((item) => item.value > 0)}
            />
            <BarList
              title="Concluídas por ano"
              emptyMessage="Conclua obras para ver a evolução por ano."
              items={stats.completedByYear.slice(-8).reverse().map((entry) => ({ label: String(entry.year), value: entry.count }))}
            />
            <BarList
              title="Gêneros favoritos"
              emptyMessage="Os gêneros aparecem conforme você conclui obras."
              items={stats.topGenres.map((entry) => ({ label: entry.genre, value: entry.count }))}
            />
            <section className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5">
              <h2 className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500"><Clock size={12} /> Suas maiores notas</h2>
              {stats.topRated.length === 0 ? (
                <p className="text-sm text-neutral-500">Dê notas às obras para ver suas favoritas.</p>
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
