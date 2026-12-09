import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogCacheService } from "./catalogCacheRules.js";

type JsonObject = Record<string, unknown>;

export type CatalogBook = {
  author: string;
  backdrop: string;
  category: string;
  cover: string;
  description?: string;
  id: string;
  isbn: string;
  pageCount: string;
  publisher: string;
  releaseYear: string;
  source: "google-books" | "open-library";
  title: string;
  volume?: string;
};

export type CatalogBookRow = {
  data: CatalogBook;
  isbn: string | null;
  release_year: number | null;
  search_text: string;
  source_id: string;
  title: string;
};

const MAX_ROWS = 40;
const PORTUGUESE = new Set(["por", "pt", "pt-br", "pt_br"]);

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.map(text).filter(Boolean) : [];
}

export function normalizeBookText(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function normalizeIsbn(value: string) {
  return value.replace(/[^0-9xX]/g, "").toUpperCase();
}

function getYear(value: unknown) {
  return String(value ?? "").match(/\d{4}/)?.[0] ?? "";
}

function stripHtml(value: string) {
  return value.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>\s*<p[^>]*>/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
}

function toRow(book: CatalogBook): CatalogBookRow {
  const year = Number(book.releaseYear);

  return {
    data: book,
    isbn: book.isbn || null,
    release_year: Number.isInteger(year) && year > 0 ? year : null,
    search_text: normalizeBookText(`${book.title} ${book.author}`),
    source_id: book.id,
    title: book.title,
  };
}

function mapGoogleVolume(volume: JsonObject): CatalogBook | null {
  const info = isObject(volume.volumeInfo) ? volume.volumeInfo : null;
  const title = text(info?.title);
  if (!info || !title) return null;

  const links = isObject(info.imageLinks) ? info.imageLinks : {};
  const cover = text(links.extraLarge || links.large || links.medium || links.small || links.thumbnail || links.smallThumbnail).replace(/^http:/, "https:");
  const isbns = (Array.isArray(info.industryIdentifiers) ? info.industryIdentifiers : [])
    .map((identifier) => (isObject(identifier) ? normalizeIsbn(text(identifier.identifier)) : ""))
    .filter((isbn) => isbn.length === 10 || isbn.length === 13);
  const volumeNumber = isObject(info.seriesInfo) ? text(info.seriesInfo.bookDisplayNumber) : "";
  const subtitle = text(info.subtitle);

  return {
    author: strings(info.authors).slice(0, 2).join(", "),
    backdrop: cover,
    category: strings(info.categories).slice(0, 2).join(", "),
    cover,
    description: stripHtml(text(info.description)),
    id: `google-books/${text(volume.id) || isbns[0] || normalizeBookText(title)}`,
    isbn: isbns.find((isbn) => isbn.length === 13) ?? isbns[0] ?? "",
    pageCount: Number(info.pageCount) > 0 ? String(info.pageCount) : "",
    publisher: text(info.publisher),
    releaseYear: getYear(info.publishedDate),
    source: "google-books",
    title: subtitle ? `${title}: ${subtitle}` : title,
    ...(/^\d{1,4}$/.test(volumeNumber) ? { volume: volumeNumber } : {}),
  };
}

function editionScore(edition: JsonObject) {
  let score = 0;
  if (strings(edition.language).some((language) => PORTUGUESE.has(language.toLowerCase()))) score += 80;
  if (edition.cover_i || edition.cover_edition_key || strings(edition.isbn).length) score += 20;
  if (Number(edition.number_of_pages) > 0) score += 12;
  if (strings(edition.publisher).length) score += 6;
  return score;
}

function openLibraryCover(edition: JsonObject | null, work: JsonObject) {
  if (edition && Number(edition.cover_i) > 0) return `https://covers.openlibrary.org/b/id/${edition.cover_i}-L.jpg`;
  if (edition && text(edition.cover_edition_key)) return `https://covers.openlibrary.org/b/olid/${text(edition.cover_edition_key)}-L.jpg`;
  if (Number(work.cover_i) > 0) return `https://covers.openlibrary.org/b/id/${work.cover_i}-L.jpg`;
  return "";
}

function mapOpenLibraryWork(work: JsonObject): CatalogBook | null {
  const key = text(work.key).replace(/^\//, "");
  const title = text(work.title);
  if (!key || !title) return null;

  const editions = isObject(work.editions) && Array.isArray(work.editions.docs) ? work.editions.docs.filter(isObject) : [];
  const edition = [...editions].sort((first, second) => editionScore(second) - editionScore(first))[0] ?? null;
  const cover = openLibraryCover(edition, work);
  if (!cover) return null;

  const pages = Number(edition?.number_of_pages) || Number(work.number_of_pages_median) || 0;

  return {
    author: strings(work.author_name).slice(0, 2).join(", "),
    backdrop: cover,
    category: strings(work.subject).slice(0, 2).join(", "),
    cover,
    id: key,
    isbn: edition ? strings(edition.isbn)[0] ?? "" : "",
    pageCount: pages > 0 ? String(pages) : "",
    publisher: (edition ? strings(edition.publisher)[0] : "") || strings(work.publisher)[0] || "",
    releaseYear: getYear(edition ? strings(edition.publish_date)[0] : "") || getYear(work.first_publish_year),
    source: "open-library",
    title: text(edition?.title) || title,
  };
}

export function extractCatalogBooks(service: CatalogCacheService, endpoint: string, payload: string): CatalogBookRow[] {
  const path = endpoint.split(/[?#]/)[0] ?? "";
  let data: unknown;

  try {
    data = JSON.parse(payload);
  } catch {
    return [];
  }

  if (!isObject(data)) return [];

  const books = service === "google-books" && path === "volumes" && Array.isArray(data.items)
    ? data.items.filter(isObject).map(mapGoogleVolume)
    : service === "books" && path === "search.json" && Array.isArray(data.docs)
      ? data.docs.filter(isObject).map(mapOpenLibraryWork)
      : [];

  const rows = new Map<string, CatalogBookRow>();
  books.forEach((book) => {
    if (book && book.cover) rows.set(book.id, toRow(book));
  });

  return [...rows.values()].slice(0, MAX_ROWS);
}

export async function ingestCatalogBooks(client: SupabaseClient, service: CatalogCacheService, endpoint: string, payload: string) {
  const rows = extractCatalogBooks(service, endpoint, payload);
  if (rows.length === 0) return;

  try {
    const { error } = await client.rpc("ingest_catalog_books", { p_rows: rows });
    if (error) console.warn("[catalog-books] ingestão falhou", error.message);
  } catch (error) {
    console.warn("[catalog-books] ingestão falhou", error);
  }
}
