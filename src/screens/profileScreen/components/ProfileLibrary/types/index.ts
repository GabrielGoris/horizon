import type { ReactNode } from "react";
import type { MediaItem, MediaType } from "../../../../../types";
import type { PublicCustomList } from "../../../../../types/customLibrary";

export type LibraryTabModel = {
  accentColor?: string;
  count: number;
  icon: ReactNode;
  key: string;
  label: string;
};

export type LibraryTabProps = {
  isActive: boolean;
  onSelect: (key: string) => void;
  tab: LibraryTabModel;
};

export type MediaItemsGridProps = {
  items: MediaItem[];
  mediaType: MediaType;
  onSelectItem: (item: MediaItem) => void;
};

export type CustomEntriesGridProps = {
  list: PublicCustomList;
};

export type PublicEntryCardProps = {
  entry: PublicCustomList["entries"][number];
  list: PublicCustomList;
};
