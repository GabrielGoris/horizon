import type { RecommendationMedia } from "../../services/recommendationService/types";
import type { MediaItem } from "../../types";

function toText(value?: string | number | null) {
  if (value === undefined || value === null) return undefined;
  const text = String(value).trim();
  return text || undefined;
}

export function toMediaSnapshot(item: MediaItem): RecommendationMedia {
  return {
    backdrop: toText(item.backdrop),
    book_format: item.type === "books" ? item.book_format : undefined,
    campaign_hours: toText(item.campaign_hours),
    category: toText(item.category),
    cover: toText(item.cover),
    creator: toText(item.creator),
    description: toText(item.description),
    director: toText(item.director),
    episode_count: toText(item.episode_count),
    media_format: item.media_format,
    meta: toText(item.meta),
    page_count: toText(item.page_count),
    release_year: toText(item.releaseYear),
    runtime_minutes: toText(item.runtime_minutes),
    season_count: toText(item.season_count),
    title: item.title,
    volume_number: item.type === "books" ? toText(item.volume_number) : undefined,
  };
}
