import { ChevronLeft } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "../../components/AppLayout";
import { useCopyToLibrary } from "../../hooks/useCopyToLibrary";
import { useDismissals } from "../../hooks/useDismissals";
import { useInfiniteList } from "../../hooks/useInfiniteList";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import { getQuickAddKey } from "../../hooks/useQuickAdd/utils";
import { applyDismissals } from "../../services/dismissalService/utils";
import { CATEGORIES } from "../initialScreen/consts";
import { DiscoverPreview } from "../discoverScreen/components/DiscoverPreview";
import { DiscoverQuickActions } from "../discoverScreen/components/DiscoverQuickActions";
import { FriendsPopularCard } from "../discoverScreen/components/FriendsPopularCard";
import { TrendingCard } from "../discoverScreen/components/TrendingCard";
import { TRENDING_COPY } from "../discoverScreen/consts";
import type { DiscoverSelection } from "../discoverScreen/types";
import { useDiscoverList } from "./hooks/useDiscoverList";
import type { DiscoverListScreenProps } from "./types";
import { t } from "../../i18n/index.ts";

const GRID_CLASS = "grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5";

export function DiscoverListScreen({ section, type }: DiscoverListScreenProps) {
  const [selected, setSelected] = useState<DiscoverSelection | null>(null);
  const [held, setHeld] = useState<DiscoverSelection | null>(null);
  const copyToLibrary = useCopyToLibrary();
  const list = useDiscoverList(type, section);
  const quickAdd = useQuickAdd({ selectedType: type });
  const { sentinelRef } = useInfiniteList(list.trending, list.trending.length || 1, { hasMore: list.hasMore, onLoadMore: list.loadMore });
  const { dismiss, dismissals } = useDismissals(type);
  const friendsItems = useMemo(() => applyDismissals(list.friends, dismissals, ({ item }) => ({ category: item.category, releaseYear: item.releaseYear, title: item.title, type })), [dismissals, list.friends, type]);
  const trendingItems = useMemo(() => applyDismissals(list.trending, dismissals, ({ result }) => ({ category: result.category, releaseYear: result.releaseYear, title: result.title, type })), [dismissals, list.trending, type]);
  const category = CATEGORIES.find((item) => item.id === type);
  const copy = section === "friends"
    ? { subtitle: t("discover.obrasQueSeusAmigosTem"), title: t("discover.popularEntreAmigos") }
    : TRENDING_COPY[type] ?? { subtitle: "", title: t("discover.emAlta") };
  const isEmpty = section === "friends" ? friendsItems.length === 0 : trendingItems.length === 0;

  return (
    <AppLayout title={copy.title}>
      <div className="border-b border-white/5 pb-4">
        <Link to={`/discover?tipo=${type}`} className="mb-3 inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500 transition hover:text-noir-champagne">
          <ChevronLeft size={14} /> {t("discover.descobrir")}
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl font-extrabold text-white">{copy.title}</h1>
            <p className="mt-1 text-sm text-neutral-500">{copy.subtitle}</p>
          </div>
          {category && (
            <span className="flex h-8 items-center gap-2 rounded-lg border border-white/10 px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-400">
              {category.icon}
              {category.plural}
            </span>
          )}
        </div>
      </div>

      {list.status === "loading" ? (
        <div className={GRID_CLASS}>
          {Array.from({ length: 10 }, (_, index) => <div key={index} className="aspect-[2/3] animate-pulse bg-white/[0.04]" />)}
        </div>
      ) : list.status === "error" ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("discover.naoFoiPossivelCarregarAgora")}</p>
      ) : isEmpty ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("discover.nadaParaMostrarPorAqui")}</p>
      ) : section === "friends" ? (
        <div className={GRID_CLASS}>
          {friendsItems.map((entry) => <FriendsPopularCard key={entry.item.id} className="w-full" entry={entry} onHold={(item) => setHeld({ entry: item, kind: "friends" })} onSelect={(item) => setSelected({ entry: item, kind: "friends" })} />)}
        </div>
      ) : (
        <>
          <div className={GRID_CLASS}>
            {trendingItems.map((target) => (
              <TrendingCard
                key={getQuickAddKey(target)}
                className="w-full"
                target={target}
                state={quickAdd.getState(target)}
                onOpen={(item) => setSelected({ kind: "trending", target: item })}
                onHold={(item) => setHeld({ kind: "trending", target: item })}
                onQuickAdd={(item) => void quickAdd.quickAdd(item)}
              />
            ))}
          </div>
          {list.hasMore && <div ref={sentinelRef} className="h-10" aria-label={t("discover.carregandoMaisItens")} />}
          {list.isLoadingMore && <p className="text-center font-mono text-[10px] uppercase tracking-widest text-neutral-600">{t("discover.carregandoMais")}</p>}
        </>
      )}

      {held && (
        <DiscoverQuickActions
          onAddFriendItem={copyToLibrary}
          onClose={() => setHeld(null)}
          onDismiss={dismiss}
          onOpen={() => {
            setSelected(held);
            setHeld(null);
          }}
          onQuickAdd={quickAdd.quickAdd}
          selection={held}
          type={type}
        />
      )}
      <DiscoverPreview
        getQuickAddState={quickAdd.getState}
        onClose={() => setSelected(null)}
        onDismiss={(media) => void dismiss(media)}
        onQuickAdd={(item) => void quickAdd.quickAdd(item)}
        selection={selected}
        type={type}
      />
    </AppLayout>
  );
}
