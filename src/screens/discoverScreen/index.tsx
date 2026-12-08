import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AppLayout } from "../../components/AppLayout";
import { useCopyToLibrary } from "../../hooks/useCopyToLibrary";
import { useDismissals } from "../../hooks/useDismissals";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import { getQuickAddKey } from "../../hooks/useQuickAdd/utils";
import { applyDismissals } from "../../services/dismissalService/utils";
import type { MediaType } from "../../types";
import { CATEGORIES } from "../initialScreen/consts";
import { DiscoverRow } from "./components/DiscoverRow";
import { DiscoverPreview } from "./components/DiscoverPreview";
import { DiscoverQuickActions } from "./components/DiscoverQuickActions";
import { FriendsPopularCard } from "./components/FriendsPopularCard";
import { TrendingCard } from "./components/TrendingCard";
import { TRENDING_COPY } from "./consts";
import { parseDiscoverType } from "./utils";
import { useDiscoverData } from "./hooks/useDiscoverData";
import type { DiscoverSelection } from "./types";
import { t } from "../../i18n/index.ts";

export function DiscoverScreen() {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = parseDiscoverType(searchParams.get("tipo"));
  const setType = (nextType: MediaType) => setSearchParams({ tipo: nextType }, { replace: true });
  const [selected, setSelected] = useState<DiscoverSelection | null>(null);
  const [held, setHeld] = useState<DiscoverSelection | null>(null);
  const copyToLibrary = useCopyToLibrary();
  const data = useDiscoverData(type);
  const quickAdd = useQuickAdd({ selectedType: type });
  const trendingCopy = TRENDING_COPY[type];
  const { dismiss, dismissals } = useDismissals(type);
  const friendsItems = useMemo(() => applyDismissals(data.friends.items, dismissals, ({ item }) => ({ category: item.category, releaseYear: item.releaseYear, title: item.title, type })), [data.friends.items, dismissals, type]);
  const trendingItems = useMemo(() => applyDismissals(data.trending.items, dismissals, ({ result }) => ({ category: result.category, releaseYear: result.releaseYear, title: result.title, type })), [data.trending.items, dismissals, type]);

  return (
    <AppLayout title={t("discover.descobrir")}>
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">{t("discover.descobrir")}</h1>
        <p className="mt-1 text-sm text-neutral-500">{t("discover.oQueSeusAmigosEstao")}</p>
      </div>

      <div data-horizontal-scroll className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={t("discover.tipoDeObra")}>
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={category.id === type}
            onClick={() => setType(category.id)}
            className={`flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition ${category.id === type ? "border-noir-gold/40 bg-noir-gold/10 text-noir-champagne" : "border-white/10 text-neutral-500 hover:text-white"}`}
          >
            {category.icon}
            {category.plural}
          </button>
        ))}
      </div>

      <DiscoverRow
        title={t("discover.popularEntreAmigos")}
        subtitle={t("discover.obrasQueSeusAmigosTem")}
        status={data.friends.status}
        isEmpty={friendsItems.length === 0}
        itemCount={friendsItems.length}
        seeAllTo={`/discover/${type}/friends`}
        emptyMessage={t("discover.quandoSeusAmigosAdicionaremObras")}
      >
        {friendsItems.map((entry) => <FriendsPopularCard key={entry.item.id} entry={entry} onHold={(heldEntry) => setHeld({ entry: heldEntry, kind: "friends" })} onSelect={(selectedEntry) => setSelected({ entry: selectedEntry, kind: "friends" })} />)}
      </DiscoverRow>

      {trendingCopy && (
        <DiscoverRow
          title={trendingCopy.title}
          subtitle={trendingCopy.subtitle}
          status={data.trending.status}
          isEmpty={trendingItems.length === 0}
          itemCount={trendingItems.length}
          seeAllTo={`/discover/${type}/trending`}
          emptyMessage={t("discover.nadaParaMostrarAgora")}
        >
          {trendingItems.map((target) => (
            <TrendingCard
              key={getQuickAddKey(target)}
              target={target}
              state={quickAdd.getState(target)}
              onOpen={(item) => setSelected({ kind: "trending", target: item })}
              onHold={(item) => setHeld({ kind: "trending", target: item })}
              onQuickAdd={(item) => void quickAdd.quickAdd(item)}
            />
          ))}
        </DiscoverRow>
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
