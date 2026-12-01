import type { CustomEntry, CustomLibraryCategory, CustomPriorityItem } from "../../types/customLibrary";

export function toCustomPriorityItem(category: CustomLibraryCategory, entry: CustomEntry): CustomPriorityItem {
  return {
    id: entry.id,
    title: entry.title,
    cover: entry.cover_url || entry.photos[0]?.signed_url,
    creator: category.name_singular,
    wishlist_position: entry.wishlist_position ?? null,
    wishlist_added_at: entry.wishlist_added_at ?? null,
    category,
    entry,
  };
}
