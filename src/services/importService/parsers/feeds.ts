import type { ImportEntry } from "../types/index.ts";
import { toHalfStars, toIsoDate } from "./csv.ts";

function decode(value: string) {
  return value
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0*39;|&apos;/g, "'")
    .trim();
}

function readTag(block: string, tag: string) {
  const escaped = tag.replace(":", "\\:");
  const match = block.match(new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)</${escaped}>`));
  return match ? decode(match[1]) : "";
}

function items(xml: string) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((match) => match[1]);
}

export type LetterboxdFeedEntry = ImportEntry;

export function parseLetterboxdRss(xml: string): LetterboxdFeedEntry[] {
  const films = new Map<string, LetterboxdFeedEntry>();

  items(xml).forEach((block) => {
    const title = readTag(block, "letterboxd:filmTitle");
    if (!title) return;

    const year = readTag(block, "letterboxd:filmYear") || undefined;
    const tmdbId = Number(readTag(block, "tmdb:movieId"));
    const rating = Number.parseFloat(readTag(block, "letterboxd:memberRating"));
    const watchedAt = toIsoDate(readTag(block, "letterboxd:watchedDate"));
    const key = Number.isInteger(tmdbId) && tmdbId > 0 ? `tmdb:${tmdbId}` : `${title}|${year ?? ""}`;
    const current = films.get(key);

    if (current) {
      if (watchedAt && (!current.completedAt || watchedAt > current.completedAt)) current.completedAt = watchedAt;
      if (!current.rating && rating > 0) current.rating = Math.min(5, Math.round(rating * 2) / 2);
      return;
    }

    films.set(key, {
      completedAt: watchedAt,
      key: `letterboxd:${key}`,
      mediaFormat: "movie",
      rating: rating > 0 ? Math.min(5, Math.round(rating * 2) / 2) : undefined,
      status: "complete",
      title,
      tmdbId: Number.isInteger(tmdbId) && tmdbId > 0 ? tmdbId : undefined,
      type: "movies",
      year,
    });
  });

  return [...films.values()];
}

export type GoodreadsFeedEntry = ImportEntry;

const SERIES_SUFFIX = /\s*\(([^()]*?),?\s*#(\d+(?:\.\d+)?)\)\s*$/;

function toDateFromRfc(value: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

export function parseGoodreadsRss(xml: string): GoodreadsFeedEntry[] {
  return items(xml).flatMap((block) => {
    const rawTitle = readTag(block, "title");
    if (!rawTitle) return [];

    const shelves = readTag(block, "user_shelves").toLowerCase();
    const readAt = toDateFromRfc(readTag(block, "user_read_at"));
    const status: ImportEntry["status"] = /\b(dnf|did-not-finish|abandoned)\b/.test(shelves)
      ? "dropped"
      : shelves.includes("currently-reading") ? "in_progress" : shelves.includes("to-read") ? "queue" : "complete";
    const series = rawTitle.match(SERIES_SUFFIX);
    const volume = series ? Number(series[2]) : NaN;
    const pages = Number(readTag(block, "num_pages"));
    const cover = readTag(block, "book_large_image_url") || readTag(block, "book_image_url");

    return [{
      author: readTag(block, "author_name") || undefined,
      bookFormat: /\bmanga\b/.test(shelves) ? "manga" as const : undefined,
      completedAt: status === "complete" ? readAt : undefined,
      cover: cover && !/nophoto/.test(cover) ? cover : undefined,
      isbn: readTag(block, "isbn").replace(/[^0-9Xx]/g, "") || undefined,
      key: `goodreads:${readTag(block, "book_id") || rawTitle}`,
      pages: Number.isFinite(pages) && pages > 0 ? pages : undefined,
      rating: toHalfStars(Number(readTag(block, "user_rating")), 5),
      status,
      title: series ? rawTitle.replace(SERIES_SUFFIX, "").trim() : rawTitle.trim(),
      type: "books" as const,
      volume: Number.isInteger(volume) && volume > 0 ? volume : undefined,
      year: readTag(block, "book_published") || undefined,
    }];
  });
}

export type MalListRow = {
  anime_id?: number;
  anime_media_type_string?: string;
  anime_title?: string;
  manga_id?: number;
  manga_title?: string;
  score?: number;
  status?: number;
};

const MAL_STATUS: Record<number, ImportEntry["status"]> = { 1: "in_progress", 2: "complete", 3: "in_progress", 4: "dropped", 6: "queue" };

export function parseMalListRows(rows: MalListRow[], kind: "anime" | "manga"): ImportEntry[] {
  return rows.flatMap((row) => {
    const malId = Number(kind === "anime" ? row.anime_id : row.manga_id);
    const title = String((kind === "anime" ? row.anime_title : row.manga_title) ?? "");
    if (!malId || !title) return [];

    return [{
      bookFormat: kind === "manga" ? "manga" as const : undefined,
      key: `myanimelist:${kind}:${malId}`,
      malId,
      mediaFormat: kind === "anime" ? (String(row.anime_media_type_string).toLowerCase() === "movie" ? "movie" as const : "series" as const) : undefined,
      rating: toHalfStars(Number(row.score), 10),
      status: MAL_STATUS[Number(row.status)] ?? "queue",
      title,
      type: kind === "anime" ? "animes" as const : "books" as const,
    }];
  });
}
