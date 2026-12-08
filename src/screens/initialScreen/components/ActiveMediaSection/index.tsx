import { MediaCard } from "../../../../components/MediaCard";
import { VirtualMediaGrid } from "../../../../components/VirtualMediaGrid";
import { useInfiniteList } from "../../../../hooks/useInfiniteList";
import type { ActiveMediaSectionProps } from "../types";
import { t } from "../../../../i18n/index.ts";

const ACTIVE_SECTION_LABELS = {
  animes: t("library.assistindo"),
  games: t("library.jogando"),
  movies: t("library.assistindo"),
  books: t("library.lendo"),
};

export function ActiveMediaSection({ items, mediaType, onPrioritizeMedia, onQuickActions, onSelectMedia }: ActiveMediaSectionProps) {
  const { hasMore, sentinelRef, visibleItems } = useInfiniteList(items);
  if (!items.length || !mediaType) {
    return null;
  }

  return (
    <section className="mb-12">
      <div className="mb-5 border-b border-white/5 pb-3">
        <h3 className="font-serif text-2xl font-bold italic tracking-normal text-white">
          {ACTIVE_SECTION_LABELS[mediaType]}
        </h3>
      </div>

      <VirtualMediaGrid
        items={visibleItems}
        renderItem={(item) => (
          <MediaCard
            key={item.id}
            item={item}
            onClick={onSelectMedia}
            onPrioritize={onPrioritizeMedia}
            onQuickActions={onQuickActions}
          />
        )}
      />
      {hasMore && <div ref={sentinelRef} className="h-10" aria-label={t("library.carregandoMaisObrasEmAndamento")} />}
    </section>
  );
}
