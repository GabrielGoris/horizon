import { gunzipSync, strFromU8, unzipSync } from "fflate";
import type { CreateMediaDTO } from "../../schemas/media";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import { getFallbackBookCover } from "../bookCatalogService";
import { bulkCreateMedia, fetchMedia, saveAudiovisualCompletion, saveBookCompletion, updateMediaRating, updateMediaStatus } from "../mediaService";
import { findTmdbMovieById, findTmdbMovieForImport } from "../movieCatalogService";
import { fetchAniListLibrary, resolveMalEntries } from "./anilist";
import { parseGoodreads } from "./parsers/goodreads";
import { getLetterboxdFileKind, parseLetterboxd } from "./parsers/letterboxd";
import type { LetterboxdFiles } from "./parsers/letterboxd";
import { parseMyAnimeList } from "./parsers/myanimelist";
import { buildImportPlan, findImportedItemIds } from "./plan";
import { importReviews } from "../reviewService";
import type { ImportEntry, ImportPlan, ImportProgress, ImportResult, ImportSource, ResolvedImportEntry } from "./types";
import { t } from "../../i18n/index.ts";

const RESOLVE_CONCURRENCY = 4;
const CREATE_CHUNK = 40;

type ProgressHandler = (progress: ImportProgress) => void;

async function readText(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isGzip = bytes[0] === 0x1f && bytes[1] === 0x8b;
  return strFromU8(isGzip ? gunzipSync(bytes) : bytes);
}

export async function readLetterboxdFiles(files: File[]) {
  const collected: LetterboxdFiles = {};

  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      const archive = unzipSync(new Uint8Array(await file.arrayBuffer()), { filter: (entry) => Boolean(getLetterboxdFileKind(entry.name)) });
      Object.entries(archive).forEach(([name, content]) => {
        const kind = getLetterboxdFileKind(name);
        if (kind) collected[kind] = strFromU8(content);
      });
    } else {
      const kind = getLetterboxdFileKind(file.name);
      if (kind) collected[kind] = await readText(file);
    }
  }

  if (!collected.watched && !collected.diary && !collected.ratings && !collected.reviews && !collected.watchlist) {
    throw new Error(t("errors.naoAchamosWatchedCsvDiary"));
  }

  return parseLetterboxd(collected);
}

export async function readMyAnimeListFile(file: File) {
  const entries = parseMyAnimeList(await readText(file));
  if (!entries.length) throw new Error(t("errors.esseArquivoNaoPareceUma"));
  return entries;
}

export async function readGoodreadsFile(file: File) {
  const entries = parseGoodreads(await readText(file));
  if (!entries.length) throw new Error(t("errors.esseArquivoNaoPareceUma2"));
  return entries;
}

async function resolveLetterboxdEntry(entry: ImportEntry): Promise<ResolvedImportEntry> {
  const match = await (entry.tmdbId ? findTmdbMovieById(entry.tmdbId, entry.title) : findTmdbMovieForImport(entry.title, entry.year)).catch(() => null);
  if (!match) return { ...entry, isMatched: false };

  return {
    ...entry,
    altTitles: [entry.title, match.title],
    backdrop: match.backdrop,
    category: match.category,
    cover: match.cover,
    creator: match.creator,
    description: match.description,
    director: match.director,
    isMatched: true,
    meta: match.meta,
    runtimeMinutes: match.runtimeMinutes,
    title: match.title,
    type: match.isAnime ? "animes" : "movies",
    year: match.releaseYear || entry.year,
  };
}

async function mapWithConcurrency<T, R>(items: T[], limit: number, mapper: (item: T) => Promise<R>, onDone: (done: number) => void) {
  const results = new Array<R>(items.length);
  let next = 0;
  let done = 0;

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await mapper(items[index]);
      done += 1;
      onDone(done);
    }
  }));

  return results;
}

export async function resolveImportEntries(source: ImportSource, entries: ImportEntry[], onProgress: ProgressHandler): Promise<ResolvedImportEntry[]> {
  const total = entries.length;
  const report = (done: number) => onProgress({ done, phase: "resolving", total });

  if (source === "letterboxd") return mapWithConcurrency(entries, RESOLVE_CONCURRENCY, resolveLetterboxdEntry, report);
  if (source === "myanimelist") return resolveMalEntries(entries, report);

  report(total);
  return entries.map((entry) => ({
    ...entry,
    cover: entry.cover || (entry.isbn ? getFallbackBookCover(entry.isbn) : undefined),
    creator: entry.author,
    isMatched: true,
  }));
}

export function loadAniListEntries(userName: string) {
  return fetchAniListLibrary(userName);
}

export async function prepareImport(entries: ResolvedImportEntry[]) {
  const library = await fetchMedia({ forceRemote: true });
  return buildImportPlan(entries, library);
}

function toCreateDto(entry: ResolvedImportEntry): CreateMediaDTO {
  return {
    backdrop: entry.backdrop || entry.cover || "",
    book_format: entry.type === "books" ? entry.bookFormat ?? "" : undefined,
    category: entry.category ?? "",
    cover: entry.cover ?? "",
    creator: entry.creator ?? entry.author ?? "",
    description: entry.description ?? "",
    director: entry.director ?? "",
    episode_count: entry.episodes ? String(entry.episodes) : undefined,
    media_format: entry.type === "movies" || entry.type === "animes" ? entry.mediaFormat ?? "movie" : undefined,
    meta: entry.meta ?? "",
    page_count: entry.pages ? String(entry.pages) : undefined,
    rating: entry.rating ? String(entry.rating) : undefined,
    release_year: entry.year ?? "",
    runtime_minutes: entry.runtimeMinutes || undefined,
    status: entry.status,
    title: entry.title,
    type: entry.type,
    volume_number: entry.type === "books" && entry.volume ? String(entry.volume) : undefined,
  };
}

async function applyUpdate(update: ImportPlan["updates"][number]) {
  const { entry, itemId } = update;

  if (update.status) await updateMediaStatus(itemId, update.status);

  const isFinished = (update.status ?? entry.status) === "complete" || (update.status ?? entry.status) === "dropped";
  const date = update.completedAt ?? update.existingCompletedAt ?? "";

  if (isFinished && date && (update.completedAt || update.rating)) {
    const rating = update.rating ? String(update.rating) : update.existingRating ?? "";
    if (entry.type === "books") await saveBookCompletion(itemId, { finishedAt: date, pages: entry.pages ? String(entry.pages) : undefined, rating });
    else await saveAudiovisualCompletion(itemId, { rating, watchedAt: date });
    return;
  }

  if (update.rating) await updateMediaRating(itemId, String(update.rating));
}

export async function runImport(plan: ImportPlan, onProgress: ProgressHandler): Promise<ImportResult> {
  const total = plan.creates.length + plan.updates.length;
  const result: ImportResult = { created: 0, failed: [], updated: 0 };
  let done = 0;
  const report = () => onProgress({ done, phase: "importing", total });

  report();

  for (let start = 0; start < plan.creates.length; start += CREATE_CHUNK) {
    const chunk = plan.creates.slice(start, start + CREATE_CHUNK);

    try {
      const saved = await bulkCreateMedia(chunk.map((entry) => ({ completedAt: entry.completedAt, data: toCreateDto(entry) })));
      result.created += saved.created;
      if (saved.completionError) {
        chunk
          .filter((entry) => entry.completedAt && (entry.status === "complete" || entry.status === "dropped"))
          .forEach((entry) => result.failed.push({ message: t("errors.importedWithoutDate", { error: saved.completionError }), title: entry.title }));
      }
    } catch (error) {
      console.error(error);
      chunk.forEach((entry) => result.failed.push({ message: error instanceof Error ? error.message : t("errors.erroAoSalvar"), title: entry.title }));
    }

    done += chunk.length;
    report();
  }

  for (const update of plan.updates) {
    try {
      await applyUpdate(update);
      result.updated += 1;
    } catch (error) {
      console.error(error);
      result.failed.push({ message: error instanceof Error ? error.message : t("errors.erroAoAtualizar"), title: update.entry.title });
    }

    done += 1;
    report();
  }

  const library = await fetchMedia({ forceRemote: true }).catch((error) => {
    console.warn(error);
    return null;
  });
  const reviewed = [...plan.creates, ...plan.updates.map((update) => update.entry), ...plan.unchanged].filter((entry) => entry.review);

  if (library && reviewed.length) {
    const itemIds = findImportedItemIds(reviewed, library);
    const rows = reviewed.flatMap((entry) => {
      const mediaItemId = itemIds.get(entry.key);
      return mediaItemId && entry.review ? [{ ...entry.review, mediaItemId }] : [];
    });

    try {
      result.reviews = await importReviews(rows);
    } catch (error) {
      console.error(error);
      result.failed.push({ message: error instanceof Error ? error.message : t("errors.erroAoSalvar"), title: t("importer.reviewsLabel") });
    }
  }

  notifyLibraryUpdated();
  return result;
}

export type { ImportEntry, ImportPlan, ImportProgress, ImportResult, ImportSource, ImportUpdate, ResolvedImportEntry } from "./types";
