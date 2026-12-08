import { Search } from "lucide-react";
import { MediaCard } from "../../../../../../components/MediaCard";
import { useInfiniteList } from "../../../../../../hooks/useInfiniteList";
import { LibraryFilters } from "../../../../../initialScreen/components/LibraryFilters";
import { useProfileMediaFilters } from "../../../../hooks/useProfileMediaFilters";
import type { MediaItemsGridProps } from "../../types";
import { t } from "../../../../../../i18n/index.ts";

export function MediaItemsGrid({ items, mediaType, onSelectItem }: MediaItemsGridProps) {
  const filters = useProfileMediaFilters(items, mediaType);
  const { hasMore, sentinelRef, visibleItems } = useInfiniteList(filters.filteredItems);

  return (
    <>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative min-w-0 md:w-80">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="search"
            value={filters.searchQuery}
            onChange={(event) => filters.setSearchQuery(event.target.value)}
            placeholder={t("social.buscarNestaBiblioteca")}
            className="h-10 w-full rounded-full border border-white/5 bg-[#18181c] pl-10 pr-4 text-xs text-white outline-none transition-all placeholder:text-neutral-600 focus:border-noir-gold"
          />
        </div>
        <LibraryFilters
          activeTab={mediaType}
          mediaType={mediaType}
          itemCount={filters.filteredItems.length}
          isOpen={filters.isOpen}
          hasActiveFilters={filters.hasActiveFilters}
          statusFilter={filters.statusFilter}
          completedYearFilter={filters.completedYearFilter}
          gamePlatformFilter={filters.gamePlatformFilter}
          mediaFormatFilter={filters.mediaFormatFilter}
          sortMode={filters.sortMode}
          onToggle={() => filters.setIsOpen(!filters.isOpen)}
          onClose={() => filters.setIsOpen(false)}
          onStatusFilterChange={filters.setStatusFilter}
          onCompletedYearFilterChange={filters.setCompletedYearFilter}
          onGamePlatformFilterChange={filters.setGamePlatformFilter}
          onMediaFormatFilterChange={filters.setMediaFormatFilter}
          onSortModeChange={filters.setSortMode}
          onClearFilters={filters.clearFilters}
        />
      </div>

      {visibleItems.length === 0 ? (
        <p className="py-16 text-center text-sm text-neutral-500">{t("social.nenhumaObraCorrespondeAosFiltros")}</p>
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
          {visibleItems.map((item) => <MediaCard key={item.id} item={item} onClick={onSelectItem} />)}
        </div>
      )}
      {hasMore && <div ref={sentinelRef} className="h-10" aria-label={t("social.carregandoMaisItens")} />}
    </>
  );
}
