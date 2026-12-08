import type { MediaStatus, MediaType } from "../../../types";
import { mediaStatusLabels } from "../../../consts/mediaStatus";
import { t } from "../../../i18n/index.ts";

export const typeLabels: Record<MediaType, string> = {
  animes: "Anime",
  games: t("mediaType.game"),
  movies: t("mediaType.movie"),
  books: t("mediaType.book"),
};

export const statusLabels: Record<MediaStatus, string> = mediaStatusLabels;
