import type { WatchSource } from "../../../services/watchProvidersService/types";
import type { MediaItem } from "../../../types";

export function getPreviewTypeLabel(item: MediaItem) {
  if (item.type === "animes") return "Anime";
  if (item.type === "movies") return item.media_format === "series" ? "Série" : "Filme";
  if (item.type === "games") return "Jogo";

  return "Livro";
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
