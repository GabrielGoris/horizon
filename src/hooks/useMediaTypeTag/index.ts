import { useEffect, useSyncExternalStore } from "react";
import { getMangaHint, getMangaHintsVersion, requestMangaHint, subscribeMangaHints } from "../../services/mangaLookupService";
import { getSeriesTitle, shouldLookupManga } from "../../utils/mediaTypeLabel";
import type { LabelSource } from "../../utils/mediaTypeLabel";

export function useMangaHint(item: LabelSource) {
  const seriesTitle = shouldLookupManga(item) ? getSeriesTitle(item.title) : "";

  useSyncExternalStore(subscribeMangaHints, getMangaHintsVersion, getMangaHintsVersion);

  useEffect(() => {
    if (seriesTitle) requestMangaHint(seriesTitle);
  }, [seriesTitle]);

  return seriesTitle ? getMangaHint(seriesTitle) : undefined;
}
