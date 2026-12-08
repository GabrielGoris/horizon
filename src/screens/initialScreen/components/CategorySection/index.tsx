import { useMemo } from "react";
import { MediaCard } from "../../../../components/MediaCard";
import { RecommendationMediaCard } from "../../../../components/RecommendationMediaCard";
import { VirtualMediaGrid } from "../../../../components/VirtualMediaGrid";
import { Plus } from "lucide-react";
import { useInfiniteList } from "../../../../hooks/useInfiniteList";
import { ActiveMediaSection } from "../ActiveMediaSection";
import { LibraryFilters } from "../LibraryFilters/index";
import { ActiveFilterChips } from "../../../../components/ActiveFilterChips";
import { getLibraryFilterChips } from "../LibraryFilters/chips";
import type { CategorySectionProps, LibraryGridEntry } from "../types";
import { t } from "../../../../i18n/index.ts";

export function CategorySection({ activeItems, activeLabel, activeTab, filters, hasMore, isLoadingMore, itemCount, items, mediaType, onAddClick, onLoadMore, onOpenRecommendation, onPrioritizeMedia, onQuickActions, onSelectMedia, recommendations }: CategorySectionProps) {
  const { sentinelRef, visibleItems } = useInfiniteList(items, 30, { hasMore, onLoadMore });
  const gridEntries = useMemo<LibraryGridEntry[]>(() => [
    ...(filters.hasActiveFilters ? [] : recommendations.map((recommendation) => ({ kind: "recommendation" as const, recommendation }))),
    ...visibleItems.map((item) => ({ item, kind: "media" as const })),
  ], [filters.hasActiveFilters, recommendations, visibleItems]);

  return (
    <>
      <ActiveMediaSection
        items={activeItems}
        mediaType={mediaType}
        onPrioritizeMedia={onPrioritizeMedia}
        onQuickActions={onQuickActions}
        onSelectMedia={onSelectMedia}
      />

      <section className="relative">
        <div className="relative mb-8 flex flex-col gap-3 border-b border-white/5 pb-4 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <h3 className="font-serif text-2xl font-bold italic tracking-normal text-white">{activeLabel}</h3>
            <button type="button" onClick={onAddClick} aria-label={t("library.addIn", { label: activeLabel })} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.04] text-noir-gold transition hover:bg-noir-gold/15 hover:text-noir-champagne md:hidden"><Plus size={16} /></button>
          </div>
          <LibraryFilters
            activeTab={activeTab}
            mediaType={mediaType}
            itemCount={itemCount}
            isOpen={filters.isFiltersOpen}
            hasActiveFilters={filters.hasActiveFilters}
            isLocked={filters.isLocked}
            statusFilter={filters.statusFilter}
            completedYearFilter={filters.completedYearFilter}
            gamePlatformFilter={filters.gamePlatformFilter}
            mediaFormatFilter={filters.mediaFormatFilter}
            originFilter={filters.originFilter}
            sortMode={filters.sortMode}
            onToggle={() => filters.setIsFiltersOpen(!filters.isFiltersOpen)}
            onClose={() => filters.setIsFiltersOpen(false)}
            onStatusFilterChange={filters.setStatusFilter}
            onCompletedYearFilterChange={filters.setCompletedYearFilter}
            onGamePlatformFilterChange={filters.setGamePlatformFilter}
            onMediaFormatFilterChange={filters.setMediaFormatFilter}
            onOriginFilterChange={filters.setOriginFilter}
            onSortModeChange={filters.setSortMode}
            onClearFilters={filters.clearFilters}
            onToggleLock={filters.toggleLock}
          />
        </div>

        <ActiveFilterChips onClear={filters.clearFilters} chips={getLibraryFilterChips({
          activeTab,
          completedYear: filters.completedYearFilter,
          mediaFormat: filters.mediaFormatFilter,
          mediaType,
          origin: filters.originFilter,
          platform: filters.gamePlatformFilter,
          sortMode: filters.sortMode,
          status: filters.statusFilter,
        }).map((chip) => ({ ...chip, remove: () => {
          if (chip.id === "origin") filters.setOriginFilter("all");
          else if (chip.id === "status") filters.setStatusFilter("all");
          else if (chip.id === "year") filters.setCompletedYearFilter("");
          else if (chip.id === "platform") filters.setGamePlatformFilter("all");
          else if (chip.id === "format") filters.setMediaFormatFilter("all");
          else filters.setSortMode("title_asc");
        } }))} />
        <VirtualMediaGrid
          items={gridEntries}
          renderItem={(entry) => entry.kind === "recommendation" ? (
            <RecommendationMediaCard
              key={`recommendation-${entry.recommendation.id}`}
              recommendation={entry.recommendation}
              onOpen={onOpenRecommendation}
            />
          ) : (
            <MediaCard
              key={entry.item.id}
              item={entry.item}
              onClick={onSelectMedia}
              onPrioritize={onPrioritizeMedia}
              onQuickActions={onQuickActions}
            />
          )}
        />
        {hasMore && (
          <div ref={sentinelRef} className="flex min-h-16 items-center justify-center" aria-label={t("library.carregarMaisObras")}>
            <button
              type="button"
              onClick={onLoadMore}
              disabled={isLoadingMore}
              className="rounded-lg border border-white/10 px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500 transition hover:border-noir-gold/35 hover:text-noir-champagne disabled:cursor-wait disabled:opacity-60"
            >
              {isLoadingMore ? t("library.carregandoObras") : t("library.carregarMais")}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
