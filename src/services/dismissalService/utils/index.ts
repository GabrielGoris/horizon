import type { DismissableMedia, MediaDismissal } from "../types";

export function splitGenres(category?: string | null) {
  return (category ?? "")
    .split(/[,/|]/)
    .map((genre) => genre.trim().toLowerCase())
    .filter(Boolean);
}

export function getDismissalKey(media: Pick<DismissableMedia, "releaseYear" | "title">) {
  const title = media.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const year = String(media.releaseYear ?? "").slice(0, 4);

  return `${title}:${year}`;
}

export function getGenreCounts(dismissals: MediaDismissal[]) {
  const counts = new Map<string, number>();

  dismissals.forEach((dismissal) => {
    dismissal.genres.forEach((genre) => counts.set(genre, (counts.get(genre) ?? 0) + 1));
  });

  return counts;
}

export function applyDismissals<T>(items: T[], dismissals: MediaDismissal[], getMedia: (item: T) => DismissableMedia) {
  if (dismissals.length === 0) return items;

  const hiddenKeys = new Set(dismissals.flatMap((dismissal) => [dismissal.item_key, ...(dismissal.similar_keys ?? [])]));
  const genreCounts = getGenreCounts(dismissals);

  return items
    .map((item, index) => {
      const media = getMedia(item);
      const score = splitGenres(media.category).reduce((total, genre) => total + (genreCounts.get(genre) ?? 0), 0);

      return { hidden: hiddenKeys.has(getDismissalKey(media)), index, item, score };
    })
    .filter((entry) => !entry.hidden)
    .sort((first, second) => first.score - second.score || first.index - second.index)
    .map((entry) => entry.item);
}
