import type { ImportEntry } from "../types/index.ts";
import { normalizeImportTitle, parseCsv, toIsoDate } from "./csv.ts";

export type LetterboxdFiles = Partial<Record<"diary" | "ratings" | "watched" | "watchlist", string>>;

const FILE_NAMES: Record<string, keyof LetterboxdFiles> = {
  "diary.csv": "diary",
  "ratings.csv": "ratings",
  "watched.csv": "watched",
  "watchlist.csv": "watchlist",
};

const IGNORED_FOLDERS = /(^|\/)(deleted|likes|lists|orphaned)\//i;

export function getLetterboxdFileKind(path: string) {
  if (IGNORED_FOLDERS.test(path)) return undefined;

  return FILE_NAMES[path.split("/").pop()?.toLowerCase() ?? ""];
}

function filmKey(row: Record<string, string>) {
  return `${normalizeImportTitle(row.Name ?? "")}|${row.Year ?? ""}`;
}

export function parseLetterboxd(files: LetterboxdFiles): ImportEntry[] {
  const films = new Map<string, ImportEntry>();

  const ensure = (row: Record<string, string>, status: ImportEntry["status"]) => {
    const key = filmKey(row);
    if (!row.Name || key.startsWith("|")) return null;

    const current = films.get(key);
    if (current) {
      if (status === "complete") current.status = "complete";
      return current;
    }

    const entry: ImportEntry = { key: `letterboxd:${key}`, mediaFormat: "movie", status, title: row.Name, type: "movies", year: row.Year || undefined };
    films.set(key, entry);
    return entry;
  };

  parseCsv(files.watched ?? "").forEach((row) => ensure(row, "complete"));

  parseCsv(files.diary ?? "").forEach((row) => {
    const entry = ensure(row, "complete");
    const watchedAt = toIsoDate(row["Watched Date"] || row.Date);
    if (entry && watchedAt && (!entry.completedAt || watchedAt > entry.completedAt)) entry.completedAt = watchedAt;
  });

  parseCsv(files.ratings ?? "").forEach((row) => {
    const entry = ensure(row, "complete");
    const rating = Number.parseFloat(row.Rating ?? "");
    if (entry && rating > 0) entry.rating = Math.min(5, Math.round(rating * 2) / 2);
  });

  parseCsv(files.watchlist ?? "").forEach((row) => ensure(row, "queue"));

  return [...films.values()];
}
