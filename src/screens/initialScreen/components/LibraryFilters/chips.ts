import { getMediaStatusLabel } from "../../../../consts/mediaStatus";
import type { MediaType } from "../../../../types";
import type { GamePlatformFilter, MediaFormatFilter, OriginFilter, SortMode, StatusFilter } from "../../types";
import { getSortOptions } from "./sortOptions";
import { t } from "../../../../i18n/index.ts";

export type LibraryFilterChipId = "origin" | "status" | "year" | "platform" | "format" | "sort";

export function getLibraryFilterChips(input: {
  activeTab: string;
  completedYear: string;
  mediaFormat: MediaFormatFilter;
  mediaType?: MediaType;
  origin?: OriginFilter;
  platform: GamePlatformFilter;
  sortMode: SortMode;
  status: StatusFilter;
}) {
  const chips: Array<{ id: LibraryFilterChipId; label: string }> = [];
  if (input.origin === "recommended") chips.push({ id: "origin", label: t("library.recomendadas") });
  if (input.status !== "all") chips.push({ id: "status", label: getMediaStatusLabel(input.status, input.mediaType) });
  if (/^\d{4}$/.test(input.completedYear)) chips.push({ id: "year", label: t("custom.yearOf", { field: input.completedYear }) });
  if (input.platform !== "all") chips.push({ id: "platform", label: input.platform });
  if (input.mediaFormat !== "all") chips.push({ id: "format", label: input.mediaFormat === "movie" ? t("library.filmes") : t("library.series") });
  if (input.sortMode !== "title_asc") chips.push({ id: "sort", label: getSortOptions(input.activeTab).find((option) => option.value === input.sortMode)?.label ?? t("library.ordenacao") });
  return chips;
}
