import type { CategoryDef } from "../../../../components/Sidebar/types";
import type { LayoutCategory } from "../../../../utils/categoryLayout";
import type { CustomWishlistPriority } from "../../hooks/useCustomWishlistPriority";
import type { WishlistPriority } from "../../hooks/useWishlistPriority";
import type { RecommendationInbox } from "../../hooks/useRecommendationInbox";
import type { MediaItem, MediaType } from "../../../../types";
import type { CustomEntry, CustomLibraryCategory } from "../../../../types/customLibrary";
import type { RecommendationWithProfile } from "../../../../services/recommendationService/types";
import type { GamePlatformFilter, LibraryFilterState, MediaFormatFilter, OriginFilter, SortMode, StatusFilter } from "../../types";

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
    originFilter: LibraryFilterState["originFilter"];
    setCompletedYearFilter: (value: string) => void;
    setGamePlatformFilter: (value: LibraryFilterState["gamePlatformFilter"]) => void;
    setIsFiltersOpen: (value: boolean) => void;
    setMediaFormatFilter: (value: LibraryFilterState["mediaFormatFilter"]) => void;
    setOriginFilter: (value: LibraryFilterState["originFilter"]) => void;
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
  onOpenRecommendation: (recommendation: RecommendationWithProfile) => void;
  recommendations: RecommendationWithProfile[];
};

export type LibraryGridEntry =
  | { item: MediaItem; kind: "media" }
  | { kind: "recommendation"; recommendation: RecommendationWithProfile };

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
  originFilter?: OriginFilter;
  sortMode: SortMode;
  onToggle: () => void;
  onClose: () => void;
  onStatusFilterChange: (status: StatusFilter) => void;
  onCompletedYearFilterChange: (year: string) => void;
  onGamePlatformFilterChange: (platform: GamePlatformFilter) => void;
  onMediaFormatFilterChange: (mediaFormat: MediaFormatFilter) => void;
  onOriginFilterChange?: (origin: OriginFilter) => void;
  onSortModeChange: (sortMode: SortMode) => void;
  onClearFilters: () => void;
  onToggleLock?: () => void;
};


export interface OriginFiltersProps {
  originFilter: OriginFilter;
  onChange: (origin: OriginFilter) => void;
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

export type PendingRecommendationsModalProps = {
  onClose: () => void;
  onOpenRecommendation: (recommendation: RecommendationWithProfile) => void;
  recommendations: RecommendationWithProfile[];
};

export type RecommendationOverlaysProps = {
  inbox: RecommendationInbox;
  isModalOpen: boolean;
  onDismissModal: () => void;
};
