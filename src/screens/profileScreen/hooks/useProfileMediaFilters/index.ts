import { useState } from "react";
import type { MediaItem, MediaType } from "../../../../types";
import { useFilteredCollection } from "../../../initialScreen/hooks/useFilteredCollection";
import type { GamePlatformFilter, MediaFormatFilter, SortMode, StatusFilter } from "../../../initialScreen/types";

const DEFAULT_SORT_MODE: SortMode = "title_asc";

export function useProfileMediaFilters(items: MediaItem[], mediaType: MediaType) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>(DEFAULT_SORT_MODE);
  const [mediaFormatFilter, setMediaFormatFilter] = useState<MediaFormatFilter>("all");
  const [gamePlatformFilter, setGamePlatformFilter] = useState<GamePlatformFilter>("all");
  const [completedYearFilter, setCompletedYearFilter] = useState("");
  const filteredItems = useFilteredCollection({
    activeTab: mediaType,
    collection: items,
    completedYearFilter,
    gamePlatformFilter,
    mediaFormatFilter,
    searchQuery: searchQuery.trim(),
    sortMode,
    statusFilter,
  });
  const hasActiveFilters = statusFilter !== "all"
    || sortMode !== DEFAULT_SORT_MODE
    || mediaFormatFilter !== "all"
    || gamePlatformFilter !== "all"
    || /^\d{4}$/.test(completedYearFilter);

  const clearFilters = () => {
    setStatusFilter("all");
    setSortMode(DEFAULT_SORT_MODE);
    setMediaFormatFilter("all");
    setGamePlatformFilter("all");
    setCompletedYearFilter("");
  };

  return {
    clearFilters,
    completedYearFilter,
    filteredItems,
    gamePlatformFilter,
    hasActiveFilters,
    isOpen,
    mediaFormatFilter,
    searchQuery,
    setCompletedYearFilter,
    setGamePlatformFilter,
    setIsOpen,
    setMediaFormatFilter,
    setSearchQuery,
    setSortMode,
    setStatusFilter,
    sortMode,
    statusFilter,
  };
}
