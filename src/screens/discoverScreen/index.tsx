import { useState } from "react";
import { AppLayout } from "../../components/AppLayout";
import { MediaPreviewSheet } from "../../components/MediaPreviewSheet";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import { getQuickAddKey } from "../../hooks/useQuickAdd/utils";
import type { FriendsPopularMedia } from "../../services/discoverService/types";
import type { MediaType } from "../../types";
import { CATEGORIES } from "../initialScreen/consts";
import { DiscoverRow } from "./components/DiscoverRow";
import { FriendStack } from "./components/FriendStack";
import { FriendsPopularCard } from "./components/FriendsPopularCard";
import { TrendingCard } from "./components/TrendingCard";
import { TRENDING_COPY } from "./consts";
import { useDiscoverData } from "./hooks/useDiscoverData";

export function DiscoverScreen() {
  const [type, setType] = useState<MediaType>("movies");
  const [selected, setSelected] = useState<FriendsPopularMedia | null>(null);
  const data = useDiscoverData(type);
  const quickAdd = useQuickAdd({ selectedType: type });
  const trendingCopy = TRENDING_COPY[type];

  return (
    <AppLayout title="Descobrir">
      <div className="border-b border-white/5 pb-4">
        <h1 className="font-serif text-3xl font-extrabold text-white">Descobrir</h1>
        <p className="mt-1 text-sm text-neutral-500">O que seus amigos estão curtindo e o que está em alta, para adicionar com um toque.</p>
      </div>

      <div data-horizontal-scroll className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Tipo de obra">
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
        title="Popular entre amigos"
        subtitle="Obras que seus amigos têm e você ainda não."
        status={data.friends.status}
        isEmpty={data.friends.items.length === 0}
        emptyMessage="Quando seus amigos adicionarem obras que você ainda não tem, elas aparecem aqui."
      >
        {data.friends.items.map((entry) => <FriendsPopularCard key={entry.item.id} entry={entry} onSelect={setSelected} />)}
      </DiscoverRow>

      {trendingCopy && (
        <DiscoverRow
          title={trendingCopy.title}
          subtitle={trendingCopy.subtitle}
          status={data.trending.status}
          isEmpty={data.trending.items.length === 0}
          emptyMessage="Nada para mostrar agora."
        >
          {data.trending.items.map((target) => (
            <TrendingCard key={getQuickAddKey(target)} target={target} state={quickAdd.getState(target)} onQuickAdd={(item) => void quickAdd.quickAdd(item)} />
          ))}
        </DiscoverRow>
      )}

      {selected && (
        <MediaPreviewSheet
          context={<FriendStack friendCount={selected.friendCount} friends={selected.friends} />}
          item={selected.item}
          onClose={() => setSelected(null)}
        />
      )}
    </AppLayout>
  );
}
