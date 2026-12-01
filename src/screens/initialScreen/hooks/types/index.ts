import type { MediaItem, MediaType } from "../../../../types";
import type { CustomLibraryCategory } from "../../../../types/customLibrary";
import type { CategoryNavigation } from "../useCategoryNavigation";
import type { LibraryFilterState } from "../../types";

export type UseFilteredCollectionParams = {
  activeTab: string;
  collection: MediaItem[];
  completedYearFilter: string;
  gamePlatformFilter: LibraryFilterState["gamePlatformFilter"];
  mediaFormatFilter: LibraryFilterState["mediaFormatFilter"];
  searchQuery: string;
  sortMode: LibraryFilterState["sortMode"];
  statusFilter: LibraryFilterState["statusFilter"];
};

export type UseWishlistPriorityParams = {
  refreshMedia: () => Promise<MediaItem[]>;
};

export type UseCustomWishlistPriorityParams = {
  onChanged: () => void | Promise<void>;
};

export type UseCustomPriorityEntriesParams = {
  categories: CustomLibraryCategory[];
  isEnabled: boolean;
};

export type UseOverviewDataParams = {
  activeTab: string;
  items: MediaItem[];
  navigation: CategoryNavigation;
  searchQuery: string;
};

export type RecommendationInboxScope = MediaType | "all";

export type UseRecommendationInboxParams = {
  scope?: RecommendationInboxScope;
  onAccepted: () => unknown;
  onOpenMedia: (mediaItemId: string) => void;
};
