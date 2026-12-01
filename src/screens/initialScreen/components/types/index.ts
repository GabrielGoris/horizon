import type { CategoryDef } from "../../../../components/Sidebar/types";
import type { LayoutCategory } from "../../../../utils/categoryLayout";
import type { CustomWishlistPriority } from "../../hooks/useCustomWishlistPriority";
import type { WishlistPriority } from "../../hooks/useWishlistPriority";
import type { MediaItem, MediaType } from "../../../../types";
import type { CustomEntry, CustomLibraryCategory } from "../../../../types/customLibrary";
import type { GamePlatformFilter, LibraryFilterState, MediaFormatFilter, SortMode, StatusFilter } from "../../types";

export type CategorySectionProps = {
  activeItems: MediaItem[];
  activeLabel: string;
  activeTab: string;
  hasMore: boolean;
  filters: {
    clearFilters: () => void;
    completedYearFilter: string;
    gamePlatformFilter: LibraryFilterState["gamePlatformFilter"];
    hasActiveFilters: boolean;
    isLocked: boolean;
    isFiltersOpen: boolean;
    mediaFormatFilter: LibraryFilterState["mediaFormatFilter"];
    setCompletedYearFilter: (value: string) => void;
    setGamePlatformFilter: (value: LibraryFilterState["gamePlatformFilter"]) => void;
    setIsFiltersOpen: (value: boolean) => void;
    setMediaFormatFilter: (value: LibraryFilterState["mediaFormatFilter"]) => void;
    setSortMode: (value: LibraryFilterState["sortMode"]) => void;
    setStatusFilter: (value: LibraryFilterState["statusFilter"]) => void;
    sortMode: LibraryFilterState["sortMode"];
    statusFilter: LibraryFilterState["statusFilter"];
    toggleLock: () => void;
  };
  items: MediaItem[];
  itemCount: number;
  isLoadingMore: boolean;
  mediaType?: MediaType;
  onPrioritizeMedia: (item: MediaItem) => void;
  onQuickActions: (item: MediaItem) => void;
  onLoadMore: () => void;
  onSelectMedia: (item: MediaItem) => void;
  onAddClick: () => void;
};

export type ActiveMediaSectionProps = {
  items: MediaItem[];
  mediaType?: MediaType;
  onPrioritizeMedia: (item: MediaItem) => void;
  onQuickActions: (item: MediaItem) => void;
  onSelectMedia: (item: MediaItem) => void;
};

export type SortOption = {
  value: SortMode;
  label: string;
};

export interface LibraryFiltersProps {
  activeTab: string;
  mediaType?: MediaType;
  itemCount: number;
  isOpen: boolean;
  hasActiveFilters: boolean;
  isLocked?: boolean;
  statusFilter: StatusFilter;
  completedYearFilter: string;
  gamePlatformFilter: GamePlatformFilter;
  mediaFormatFilter: MediaFormatFilter;
  sortMode: SortMode;
  onToggle: () => void;
  onClose: () => void;
  onStatusFilterChange: (status: StatusFilter) => void;
  onCompletedYearFilterChange: (year: string) => void;
  onGamePlatformFilterChange: (platform: GamePlatformFilter) => void;
  onMediaFormatFilterChange: (mediaFormat: MediaFormatFilter) => void;
  onSortModeChange: (sortMode: SortMode) => void;
  onClearFilters: () => void;
  onToggleLock?: () => void;
};


export interface MediaFormatFiltersProps {
  mediaFormatFilter: MediaFormatFilter;
  onChange: (mediaFormat: MediaFormatFilter) => void;
};

export type OverviewSectionProps = {
  customCategories: CustomLibraryCategory[];
  customPriorityEntries: Map<string, CustomEntry[]>;
  customSearchResults: CustomEntry[];
  isSearching: boolean;
  mainCategories: LayoutCategory[];
  searchCategories: CategoryDef[];
  onAddClick: () => void;
  onManageCustomWishlist: (category: CustomLibraryCategory) => void;
  onManageWishlist: (mediaType: MediaType) => void;
  onPrioritizeCustomEntry: (category: CustomLibraryCategory, entry: CustomEntry) => void;
  onPrioritizeMedia: (item: MediaItem) => void;
  onQuickActions: (item: MediaItem) => void;
  priorityItemsByCategory: Map<string, MediaItem[]>;
  searchQuery: string;
  searchResults: MediaItem[];
  onSelectCustomEntry: (category: CustomLibraryCategory, entry: CustomEntry) => void;
  onSelectMedia: (item: MediaItem) => void;
};

export type WishlistOverlaysProps = {
  customWishlist: CustomWishlistPriority;
  mediaWishlist: WishlistPriority;
};
