const HOUR = 60 * 60;
const DAY = 24 * HOUR;

export const PERMANENT = 100 * 365 * DAY;

export type CatalogCacheService = "books" | "brasil-api" | "goodreads" | "google-books" | "hltb" | "igdb" | "itunes" | "letterboxd" | "myanimelist" | "steam" | "streaming-availability" | "tmdb" | "youtube";

function getPath(endpoint: string) {
  return endpoint.split(/[?#]/)[0] ?? "";
}

export function getCatalogCacheTtlSeconds(service: CatalogCacheService, endpoint: string) {
  const path = getPath(endpoint);

  if (service === "tmdb") {
    if (/\/watch\/providers$/.test(path)) return 3 * DAY;
    if (/\/release_dates$/.test(path)) return 7 * DAY;
    if (/^(trending|discover)\//.test(path)) return 6 * HOUR;
    if (path === "search/multi") return 7 * DAY;
    if (/\/recommendations$/.test(path) || /^genre\//.test(path) || /^find\//.test(path) || /^(movie|tv)\/\d+$/.test(path)) return PERMANENT;
    return 0;
  }

  if (service === "steam") return path === "api/appdetails" ? PERMANENT : 7 * DAY;
  if (service === "streaming-availability") return 7 * DAY;
  if (service === "igdb" || service === "itunes") return 30 * DAY;
  if (service === "hltb" || service === "google-books" || service === "books" || service === "brasil-api" || service === "youtube") return PERMANENT;

  return 0;
}

const STEAM_DETAIL_KEYS = ["name", "steam_appid", "short_description", "about_the_game", "header_image", "capsule_image", "capsule_imagev5", "developers", "publishers", "genres", "release_date", "platforms", "type"];

type JsonObject = Record<string, unknown>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pick(source: JsonObject, keys: string[]) {
  return Object.fromEntries(keys.filter((key) => key in source).map((key) => [key, source[key]]));
}

function trimTmdbDetails(data: JsonObject) {
  const credits = isObject(data.credits) ? data.credits : null;
  if (!credits) return data;

  const crew = Array.isArray(credits.crew) ? credits.crew.filter((person) => isObject(person) && person.job === "Director") : [];

  return { ...data, credits: { crew: crew.map((person) => pick(person as JsonObject, ["id", "job", "name"])) } };
}

function trimSteamDetails(data: JsonObject) {
  return Object.fromEntries(Object.entries(data).map(([appId, entry]) => {
    if (!isObject(entry) || !isObject(entry.data)) return [appId, entry];

    const details = pick(entry.data, STEAM_DETAIL_KEYS);
    if (details.short_description) delete details.about_the_game;

    return [appId, { ...entry, data: details }];
  }));
}

export function trimCatalogPayload(service: CatalogCacheService, endpoint: string, payload: string) {
  const path = getPath(endpoint);
  const isTmdbDetails = service === "tmdb" && /^(movie|tv)\/\d+$/.test(path);
  const isSteamDetails = service === "steam" && path === "api/appdetails";

  if (!isTmdbDetails && !isSteamDetails) return payload;

  try {
    const data = JSON.parse(payload) as unknown;
    if (!isObject(data)) return payload;

    return JSON.stringify(isTmdbDetails ? trimTmdbDetails(data) : trimSteamDetails(data));
  } catch {
    return payload;
  }
}
