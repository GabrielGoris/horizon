import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogCacheService } from "./catalogCacheRules.js";

type JsonObject = Record<string, unknown>;

export type CatalogWorkRow = {
  data: JsonObject;
  is_animation: boolean;
  kind: "igdb" | "tmdb";
  popularity: number;
  release_year: number | null;
  search_text: string;
  source_id: string;
  title: string;
};

const MAX_ROWS = 60;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function normalizeCatalogText(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function toYear(value: unknown) {
  const year = Number(String(value ?? "").slice(0, 4));
  return Number.isInteger(year) && year > 1800 ? year : null;
}

function tmdbRow(item: JsonObject, mediaType: "movie" | "tv"): CatalogWorkRow | null {
  const id = Number(item.id);
  const title = String(item.title ?? item.name ?? "").trim();
  if (!Number.isInteger(id) || !title) return null;

  const original = String(item.original_title ?? item.original_name ?? "").trim();
  const genreIds = Array.isArray(item.genre_ids)
    ? item.genre_ids
    : Array.isArray(item.genres) ? item.genres.map((genre) => (isObject(genre) ? genre.id : null)) : [];
  const data: JsonObject = { ...item, genre_ids: genreIds.filter((genreId) => typeof genreId === "number"), media_type: mediaType };
  delete data.credits;

  return {
    data,
    is_animation: genreIds.includes(16),
    kind: "tmdb",
    popularity: Number(item.popularity) || 0,
    release_year: toYear(item.release_date ?? item.first_air_date),
    search_text: normalizeCatalogText([title, original].filter(Boolean).join(" ")),
    source_id: `${mediaType}:${id}`,
    title,
  };
}

function igdbRow(game: JsonObject): CatalogWorkRow | null {
  const id = Number(game.id);
  const title = String(game.name ?? "").trim();
  if (!Number.isInteger(id) || !title) return null;

  const alternatives = Array.isArray(game.alternative_names)
    ? game.alternative_names.map((alternative) => (isObject(alternative) ? String(alternative.name ?? "") : "")).filter(Boolean)
    : [];
  const timestamp = Number(game.first_release_date);

  return {
    data: game,
    is_animation: false,
    kind: "igdb",
    popularity: Number(game.total_rating_count) || 0,
    release_year: Number.isFinite(timestamp) && timestamp > 0 ? new Date(timestamp * 1000).getUTCFullYear() : null,
    search_text: normalizeCatalogText([title, ...alternatives.slice(0, 5)].join(" ")),
    source_id: String(id),
    title,
  };
}

export function extractCatalogWorks(service: CatalogCacheService, endpoint: string, payload: string): CatalogWorkRow[] {
  const path = endpoint.split(/[?#]/)[0] ?? "";
  let data: unknown;

  try {
    data = JSON.parse(payload);
  } catch {
    return [];
  }

  if (service === "tmdb") {
    const details = path.match(/^(movie|tv)\/\d+$/);
    if (details && isObject(data)) {
      const row = tmdbRow(data, details[1] as "movie" | "tv");
      return row ? [row] : [];
    }

    const listType = path.match(/^(?:trending\/(?:all|movie|tv)\/(?:day|week)|discover\/(movie|tv)|search\/multi)$/);
    if (!listType || !isObject(data) || !Array.isArray(data.results)) return [];

    const fallbackType = (listType[1] ?? path.match(/^trending\/(movie|tv)\//)?.[1]) as "movie" | "tv" | undefined;

    return data.results.flatMap((item) => {
      if (!isObject(item)) return [];
      const mediaType = item.media_type === "movie" || item.media_type === "tv" ? item.media_type : fallbackType;
      const row = mediaType ? tmdbRow(item, mediaType) : null;
      return row ? [row] : [];
    }).slice(0, MAX_ROWS);
  }

  if (service === "igdb" && path === "games" && Array.isArray(data)) {
    return data.flatMap((game) => {
      if (!isObject(game) || !("name" in game)) return [];
      const row = igdbRow(game);
      return row ? [row] : [];
    }).slice(0, MAX_ROWS);
  }

  return [];
}

export async function ingestCatalogWorks(client: SupabaseClient, service: CatalogCacheService, endpoint: string, payload: string) {
  const rows = extractCatalogWorks(service, endpoint, payload);
  if (rows.length === 0) return;

  try {
    const { error } = await client.rpc("ingest_catalog_works", { p_rows: rows });
    if (error) console.warn("[catalog-works] ingestão falhou", error.message);
  } catch (error) {
    console.warn("[catalog-works] ingestão falhou", error);
  }
}
