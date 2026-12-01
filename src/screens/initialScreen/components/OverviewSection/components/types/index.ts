import type { ReactNode } from "react";
import type { CategoryDef } from "../../../../../../components/Sidebar/types";
import type { MediaItem, MediaType } from "../../../../../../types";
import type { CustomEntry, CustomLibraryCategory } from "../../../../../../types/customLibrary";

export type OverviewCarouselProps = {
  children: ReactNode;
  itemCount: number;
};

export type CustomEntryCardProps = {
  category: CustomLibraryCategory;
  entry: CustomEntry;
  onPrioritize?: (category: CustomLibraryCategory, entry: CustomEntry) => void;
  onSelect: (category: CustomLibraryCategory, entry: CustomEntry) => void;
  rank?: number;
};

export type PrioritySectionHeaderProps = {
  libraryPath: string;
  onManage: () => void;
  title: ReactNode;
  titleColor?: string;
};

export type MediaCardActions = {
  onPrioritizeMedia: (item: MediaItem) => void;
  onQuickActions: (item: MediaItem) => void;
  onSelectMedia: (item: MediaItem) => void;
};

export type CustomEntryActions = {
  onPrioritizeCustomEntry: (category: CustomLibraryCategory, entry: CustomEntry) => void;
  onSelectCustomEntry: (category: CustomLibraryCategory, entry: CustomEntry) => void;
};

export type MediaPrioritySectionProps = MediaCardActions & {
  category: CategoryDef;
  items: MediaItem[];
  onManageWishlist: (mediaType: MediaType) => void;
};

export type CustomPrioritySectionProps = CustomEntryActions & {
  category: CustomLibraryCategory;
  entries: CustomEntry[];
  onManageCustomWishlist: (category: CustomLibraryCategory) => void;
};

export type GlobalSearchResultsProps = MediaCardActions & CustomEntryActions & {
  customCategories: CustomLibraryCategory[];
  customSearchResults: CustomEntry[];
  isSearching: boolean;
  query: string;
  searchCategories: CategoryDef[];
  searchResults: MediaItem[];
};
