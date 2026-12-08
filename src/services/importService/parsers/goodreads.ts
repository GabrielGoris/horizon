import type { ImportEntry } from "../types/index.ts";
import { parseCsv, toHalfStars, toIsoDate } from "./csv.ts";

const SERIES_SUFFIX = /\s*\(([^()]*?),?\s*#(\d+(?:\.\d+)?)\)\s*$/;

function cleanIsbn(value: string | undefined) {
  return (value ?? "").replace(/[^0-9Xx]/g, "");
}

function getStatus(row: Record<string, string>): ImportEntry["status"] {
  const shelf = (row["Exclusive Shelf"] ?? "").toLowerCase();
  const shelves = (row.Bookshelves ?? "").toLowerCase();

  if (/\b(dnf|did-not-finish|abandoned|abandonados?)\b/.test(`${shelf} ${shelves}`)) return "dropped";
  if (shelf === "read") return "complete";
  if (shelf === "currently-reading") return "in_progress";

  return "queue";
}

export function parseGoodreads(text: string): ImportEntry[] {
  return parseCsv(text).flatMap((row) => {
    const rawTitle = row.Title ?? "";
    if (!rawTitle) return [];

    const series = rawTitle.match(SERIES_SUFFIX);
    const title = series ? rawTitle.replace(SERIES_SUFFIX, "").trim() : rawTitle.trim();
    const volume = series ? Number(series[2]) : NaN;
    const shelves = (row.Bookshelves ?? "").toLowerCase();
    const isbn = cleanIsbn(row.ISBN13) || cleanIsbn(row.ISBN);
    const pages = Number(row["Number of Pages"]);
    const status = getStatus(row);

    return [{
      author: row.Author || undefined,
      bookFormat: /\b(manga|mang[aá])\b/.test(shelves) ? "manga" as const : undefined,
      completedAt: status === "complete" ? toIsoDate(row["Date Read"]) : undefined,
      isbn: isbn || undefined,
      key: `goodreads:${row["Book Id"] || title}`,
      pages: Number.isFinite(pages) && pages > 0 ? pages : undefined,
      rating: toHalfStars(Number(row["My Rating"]), 5),
      status,
      title,
      type: "books" as const,
      volume: Number.isInteger(volume) && volume > 0 ? volume : undefined,
      year: row["Original Publication Year"] || row["Year Published"] || undefined,
    }];
  });
}
