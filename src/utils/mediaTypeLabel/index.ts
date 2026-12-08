import { t } from "../../i18n/index.ts";
import type { BookFormat, MediaFormat, MediaType } from "../../types/index.ts";

export type LabelSource = {
  book_format?: BookFormat | "" | null;
  category?: string | null;
  description?: string | null;
  media_format?: MediaFormat | null;
  meta?: string | null;
  title: string;
  type: MediaType;
  volume_number?: number | string | null;
};

const MANGA_PATTERN = /(?:^|[^a-z])(mang[aá]s?|manhwa|manhua|webtoon)(?![a-z])/i;
const VOLUME_PATTERN = /(?:^|[^a-z])(?:vol(?:ume)?\.?|tomo|v\.|n[º°o]\.?|#)\s*(\d{1,4})(?!\d)/i;
const TRAILING_NUMBER_PATTERN = /[\s:\-–]\s*(\d{1,3})\s*$/;
const COMICS_PATTERN = /comics|graphic novel|quadrinhos|hist[oó]rias? em quadrinhos|\bhq\b/i;
const MANGA_PUBLISHERS = /\b(jbc|newpop|new pop|mpeg|viz media|kodansha|shueisha|shogakukan|yen press|seven seas|ivrea)\b/i;

function hasMangaText(item: LabelSource) {
  if (MANGA_PATTERN.test(`${item.category ?? ""} ${item.title}`)) return true;
  if (MANGA_PATTERN.test((item.description ?? "").slice(0, 600))) return true;

  return COMICS_PATTERN.test(item.category ?? "") && MANGA_PUBLISHERS.test(item.meta ?? "");
}

export function isManga(item: LabelSource, mangaHint?: boolean) {
  if (item.type !== "books") return false;
  if (item.book_format) return item.book_format === "manga";

  return hasMangaText(item) || mangaHint === true;
}

function isComic(item: LabelSource, mangaHint?: boolean) {
  if (item.type !== "books") return false;
  if (item.book_format) return item.book_format === "comic";

  return !isManga(item, mangaHint) && COMICS_PATTERN.test(item.category ?? "");
}

export function shouldLookupManga(item: LabelSource) {
  if (item.type !== "books" || item.book_format || hasMangaText(item)) return false;

  return COMICS_PATTERN.test(item.category ?? "") || !(item.category ?? "").trim();
}

export function getSeriesTitle(title: string) {
  return title
    .replace(/(?:^|[\s,:\-–(])(?:vol(?:ume)?\.?|tomo|v\.|n[º°o]\.?|#)\s*\d{1,4}\)?/gi, " ")
    .replace(TRAILING_NUMBER_PATTERN, " ")
    .split(/\s[:\-–]\s|:\s/)[0]
    .replace(/\s+/g, " ")
    .trim();
}

export function getBookVolume(item: LabelSource, mangaHint?: boolean) {
  if (item.type !== "books") return null;

  const saved = Number(item.volume_number);
  if (Number.isInteger(saved) && saved > 0) return saved;

  const match = item.title.match(VOLUME_PATTERN) ?? (isManga(item, mangaHint) || isComic(item, mangaHint) ? item.title.match(TRAILING_NUMBER_PATTERN) : null);
  const volume = match ? Number(match[1]) : NaN;

  return Number.isInteger(volume) && volume > 0 ? volume : null;
}

export function getMediaTypeLabel(item: LabelSource, mangaHint?: boolean) {
  if (item.type === "animes") return t("mediaType.anime");
  if (item.type === "movies") return item.media_format === "series" ? t("mediaType.series") : t("mediaType.movie");
  if (item.type === "games") return t("mediaType.game");
  if (isManga(item, mangaHint)) return t("mediaType.manga");

  return isComic(item, mangaHint) ? t("mediaType.comic") : t("mediaType.book");
}

export function getMediaTypeTag(item: LabelSource, mangaHint?: boolean) {
  const label = getMediaTypeLabel(item, mangaHint);
  const volume = getBookVolume(item, mangaHint);

  return volume ? `${label} · ${t("mediaType.volume", { volume })}` : label;
}
