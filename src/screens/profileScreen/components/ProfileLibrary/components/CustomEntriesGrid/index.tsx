import { useInfiniteList } from "../../../../../../hooks/useInfiniteList";
import type { CustomEntriesGridProps } from "../../types";
import { PublicEntryCard } from "../PublicEntryCard";
import { t } from "../../../../../../i18n/index.ts";

export function CustomEntriesGrid({ list }: CustomEntriesGridProps) {
  const { hasMore, sentinelRef, visibleItems } = useInfiniteList(list.entries);

  if (list.entries.length === 0) return <p className="py-16 text-center text-sm text-neutral-500">{t("social.nenhumItemNestaListaAinda")}</p>;

  return (
    <>
      {list.description && <p className="-mt-2 max-w-2xl text-sm text-neutral-500">{list.description}</p>}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {visibleItems.map((entry) => <PublicEntryCard key={entry.id} entry={entry} list={list} />)}
      </div>
      {hasMore && <div ref={sentinelRef} className="h-10" aria-label={t("social.carregandoMaisItens")} />}
    </>
  );
}
