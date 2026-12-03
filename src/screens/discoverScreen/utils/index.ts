import type { MediaType } from "../../../types";
import type { DismissableMedia } from "../../../services/dismissalService/types";
import type { DiscoverListSection, DiscoverSelection } from "../types";

const MEDIA_TYPES: MediaType[] = ["animes", "books", "games", "movies"];

export function parseDiscoverType(value: string | null | undefined): MediaType {
  return MEDIA_TYPES.includes(value as MediaType) ? value as MediaType : "movies";
}

export function parseDiscoverSection(value: string | null | undefined): DiscoverListSection {
  return value === "trending" ? "trending" : "friends";
}

export function getSelectionMedia(selection: DiscoverSelection, type: MediaType): DismissableMedia {
  if (selection.kind === "friends") {
    const { item } = selection.entry;
    return { category: item.category, mediaFormat: item.media_format ?? undefined, releaseYear: item.releaseYear, title: item.title, type };
  }

  const { kind, result } = selection.target;

  return {
    category: result.category,
    igdbId: kind === "game" ? result.igdbId ?? (result.source === "igdb" ? result.id : undefined) : undefined,
    releaseYear: result.releaseYear,
    title: result.title,
    tmdbTarget: kind === "movie" ? { id: result.id, mediaType: result.mediaType } : null,
    type,
  };
}

export function getSelectionTitle(selection: DiscoverSelection) {
  return selection.kind === "friends" ? selection.entry.item.title : selection.target.result.title;
}
