import type { WatchSource } from "../../../services/watchProvidersService/types";
import type { MediaItem } from "../../../types";
import { getMediaTypeTag } from "../../../utils/mediaTypeLabel";

export function getPreviewTypeLabel(item: MediaItem, mangaHint?: boolean) {
  return getMediaTypeTag(item, mangaHint);
}

export function getItemWatchSource(item: MediaItem): WatchSource | null {
  if (item.type !== "movies" && item.type !== "animes") return null;

  return {
    mediaFormat: item.media_format ?? undefined,
    releaseYear: String(item.releaseYear ?? ""),
    title: item.title,
    type: item.type,
  };
}
