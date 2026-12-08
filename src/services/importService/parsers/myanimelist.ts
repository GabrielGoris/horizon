import type { ImportEntry } from "../types/index.ts";
import { toHalfStars, toIsoDate } from "./csv.ts";

function decode(value: string) {
  return value
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#0*39;|&apos;/g, "'")
    .trim();
}

function readFields(block: string) {
  const fields: Record<string, string> = {};
  for (const match of block.matchAll(/<([a-z_]+)>([\s\S]*?)<\/\1>/g)) fields[match[1]] = decode(match[2]);
  return fields;
}

function getStatus(value: string): ImportEntry["status"] {
  const status = value.toLowerCase().replace(/[^a-z]/g, "");
  if (status === "completed" || status === "2") return "complete";
  if (status === "watching" || status === "reading" || status === "onhold" || status === "1" || status === "3") return "in_progress";
  if (status === "dropped" || status === "4") return "dropped";
  return "queue";
}

export function parseMyAnimeList(xml: string): ImportEntry[] {
  const entries: ImportEntry[] = [];

  for (const match of xml.matchAll(/<(anime|manga)>([\s\S]*?)<\/\1>/g)) {
    const isAnime = match[1] === "anime";
    const fields = readFields(match[2]);
    const malId = Number(isAnime ? fields.series_animedb_id : fields.manga_mangadb_id);
    const title = isAnime ? fields.series_title : fields.manga_title;
    if (!title) continue;

    const status = getStatus(fields.my_status ?? "");
    const seriesType = (fields.series_type ?? "").toLowerCase();

    entries.push({
      bookFormat: isAnime ? undefined : "manga",
      completedAt: status === "complete" ? toIsoDate(fields.my_finish_date) : undefined,
      key: `myanimelist:${match[1]}:${malId || title}`,
      malId: Number.isInteger(malId) && malId > 0 ? malId : undefined,
      mediaFormat: isAnime ? (seriesType === "movie" ? "movie" : "series") : undefined,
      rating: toHalfStars(Number(fields.my_score), 10),
      status,
      title,
      type: isAnime ? "animes" : "books",
    });
  }

  return entries;
}
