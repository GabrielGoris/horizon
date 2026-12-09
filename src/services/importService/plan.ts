import type { MediaItem, MediaStatus, MediaType } from "../../types/index.ts";
import { normalizeImportTitle } from "./parsers/csv.ts";
import type { ImportPlan, ImportUpdate, ResolvedImportEntry } from "./types/index.ts";

const STATUS_RANK: Record<MediaStatus, number> = {
  complete: 2,
  dropped: 1,
  in_progress: 1,
  incomplete: 1,
  queue: 0,
  unplanned: 0,
  want_to_buy: 0,
};

function getGroup(type: MediaType) {
  return type === "movies" || type === "animes" ? "audiovisual" : type;
}

function yearsMatch(first?: string, second?: string) {
  const a = Number(String(first ?? "").slice(0, 4));
  const b = Number(String(second ?? "").slice(0, 4));
  return !a || !b || Math.abs(a - b) <= 1;
}

function hasRating(item: MediaItem) {
  return Number.parseFloat(String(item.rating ?? "")) > 0;
}

function getCompletionDate(item: MediaItem) {
  return item.type === "movies" || item.type === "animes" ? item.watched_at : item.completed_at;
}

function findExisting(entry: ResolvedImportEntry, index: Map<string, MediaItem[]>) {
  const titles = [...new Set([entry.title, ...(entry.altTitles ?? [])].map(normalizeImportTitle).filter(Boolean))];
  const group = getGroup(entry.type);

  for (const title of titles) {
    const match = (index.get(`${group}|${title}`) ?? []).find((item) => {
      if (!yearsMatch(item.releaseYear, entry.year)) return false;
      if (group === "audiovisual" && item.media_format && entry.mediaFormat && item.media_format !== entry.mediaFormat) return false;
      const itemVolume = Number(item.volume_number);
      return !(group === "books" && itemVolume > 0 && entry.volume && itemVolume !== entry.volume);
    });
    if (match) return match;
  }

  return null;
}

function buildLibraryIndex(library: MediaItem[]) {
  const index = new Map<string, MediaItem[]>();
  library.forEach((item) => {
    const key = `${getGroup(item.type)}|${normalizeImportTitle(item.title)}`;
    index.set(key, [...(index.get(key) ?? []), item]);
  });
  return index;
}

export function findImportedItemIds(entries: ResolvedImportEntry[], library: MediaItem[]) {
  const index = buildLibraryIndex(library);
  return new Map(entries.map((entry) => [entry.key, findExisting(entry, index)?.id]));
}

export function buildImportPlan(entries: ResolvedImportEntry[], library: MediaItem[]): ImportPlan {
  const index = buildLibraryIndex(library);

  const plan: ImportPlan = { creates: [], unchanged: [], updates: [] };
  const planned = new Set<string>();

  entries.forEach((entry) => {
    const identity = `${getGroup(entry.type)}|${normalizeImportTitle(entry.title)}|${String(entry.year ?? "").slice(0, 4)}|${entry.volume ?? ""}`;
    if (planned.has(identity)) return;
    planned.add(identity);

    const existing = findExisting(entry, index);
    if (!existing) {
      plan.creates.push(entry);
      return;
    }

    const update: ImportUpdate = {
      entry,
      existingCompletedAt: getCompletionDate(existing) || undefined,
      existingRating: hasRating(existing) ? String(existing.rating) : undefined,
      itemId: existing.id,
    };
    const finalStatus = STATUS_RANK[entry.status] > STATUS_RANK[existing.status] ? entry.status : existing.status;

    if (finalStatus !== existing.status) update.status = finalStatus;
    if (entry.rating && !hasRating(existing)) update.rating = entry.rating;
    if (entry.completedAt && finalStatus === "complete" && !getCompletionDate(existing)) update.completedAt = entry.completedAt;

    if (update.status || update.rating || update.completedAt) plan.updates.push(update);
    else plan.unchanged.push(entry);
  });

  return plan;
}
