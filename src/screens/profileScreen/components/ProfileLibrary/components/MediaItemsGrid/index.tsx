import { MediaCard } from "../../../../../../components/MediaCard";
import { useInfiniteList } from "../../../../../../hooks/useInfiniteList";
import type { MediaItemsGridProps } from "../../types";

export function MediaItemsGrid({ items }: MediaItemsGridProps) {
  const { hasMore, sentinelRef, visibleItems } = useInfiniteList(items);

  return (
    <>
      <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {visibleItems.map((item) => <MediaCard key={item.id} item={item} />)}
      </div>
      {hasMore && <div ref={sentinelRef} className="h-10" aria-label="Carregando mais itens" />}
    </>
  );
}
