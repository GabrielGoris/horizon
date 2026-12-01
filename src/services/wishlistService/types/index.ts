import type { MediaItem } from "../../../types";

export type PriorityItem = {
  id: string;
  title: string;
  cover?: string;
  creator?: string;
  wishlist_position?: number | string | null;
  wishlist_added_at?: string | null;
};

export type PriorityPreview<T extends PriorityItem> = {
  items: T[];
  removedItem?: T;
  targetPosition: number;
};

export type WishlistPreview = PriorityPreview<MediaItem>;

export type WishlistPositionUpdate = {
  id: string;
  position: number | null;
  added_at?: string | null;
};
