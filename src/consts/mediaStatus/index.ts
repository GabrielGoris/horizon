import { t } from "../../i18n/index.ts";
import type { BaseMediaStatus, MediaFormat, MediaStatus, MediaType } from "../../types";

const BASE_MEDIA_STATUS_OPTIONS: BaseMediaStatus[] = ["queue", "in_progress", "dropped", "complete"];

function buildLabels(overrides: Partial<Record<MediaStatus, string>> = {}): Record<MediaStatus, string> {
  return {
    complete: t("status.complete"),
    dropped: t("status.dropped"),
    incomplete: t("status.incomplete"),
    in_progress: t("status.in_progress"),
    queue: t("status.queue"),
    unplanned: t("status.unplanned"),
    want_to_buy: t("status.want_to_buy"),
    ...overrides,
  };
}

export const mediaStatusLabels: Record<MediaStatus, string> = buildLabels();

export const mediaStatusLabelsByType: Record<MediaType, Record<MediaStatus, string>> = {
  animes: buildLabels({ complete: t("status.watched"), in_progress: t("status.watching") }),
  games: buildLabels({ in_progress: t("status.playing") }),
  movies: buildLabels({ complete: t("status.watched"), in_progress: t("status.watching") }),
  books: buildLabels({ complete: t("status.read"), in_progress: t("status.reading") }),
};

export function getMediaStatusLabel(status: MediaStatus, type?: MediaType) {
  if (!type) return mediaStatusLabels[status];

  return mediaStatusLabelsByType[type][status];
}

export function getMediaStatusOptions(type?: MediaType, mediaFormat?: MediaFormat): MediaStatus[] {
  if (type === "books") {
    return ["want_to_buy", "unplanned", "queue", "in_progress", "incomplete", "dropped", "complete"] satisfies MediaStatus[];
  }
  if (type === "games") {
    return ["unplanned", "queue", "in_progress", "incomplete", "dropped", "complete"] satisfies MediaStatus[];
  }

  const supportsIncomplete = type === "animes" || (type === "movies" && mediaFormat !== "movie");
  if (!supportsIncomplete) return BASE_MEDIA_STATUS_OPTIONS;

  return ["queue", "in_progress", "incomplete", "dropped", "complete"] satisfies MediaStatus[];
}
