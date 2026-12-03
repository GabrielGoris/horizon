import type { MediaType } from "../../../types";
import type { DiscoverListSection } from "../types";

const MEDIA_TYPES: MediaType[] = ["animes", "books", "games", "movies"];

export function parseDiscoverType(value: string | null | undefined): MediaType {
  return MEDIA_TYPES.includes(value as MediaType) ? value as MediaType : "movies";
}

export function parseDiscoverSection(value: string | null | undefined): DiscoverListSection {
  return value === "trending" ? "trending" : "friends";
}
