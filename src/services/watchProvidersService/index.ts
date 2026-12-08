import { getCountry, getTmdbLanguage } from "../../i18n/index.ts";
import { requestCatalog } from "../catalogProxy";
import type { TmdbSearchResponse } from "../types";
import type { DirectWatchLink, ItunesSearchResponse, StreamingAvailabilityShow, StreamingLink, TmdbTarget, WatchAvailability, WatchProvider, WatchProviderRegion, WatchProvidersResponse, WatchSource } from "./types";
import { getServiceKey, pickItunesLink, toDirectWatchLinks, toWatchOffers } from "./utils";

const WATCH_REGION = getCountry();
const TARGET_CACHE_PREFIX = "horizon:tmdb-target:";
const DIRECT_LINKS_CACHE_PREFIX = "horizon:watch-links:";
const DIRECT_LINKS_TTL_MS = 3 * 24 * 60 * 60 * 1000;
const ANILIST_URL = "https://graphql.anilist.co";
const availabilityCache = new Map<string, Promise<WatchAvailability>>();

const ANILIST_QUERY = `query ($search: String, $year: Int) {
  Media(search: $search, type: ANIME, seasonYear: $year) {
    externalLinks { site url type icon color }
  }
}`;

function normalizeTitle(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readCachedTarget(key: string): TmdbTarget | null | undefined {
  try {
    const cached = window.localStorage.getItem(`${TARGET_CACHE_PREFIX}${key}`);
    return cached === null ? undefined : JSON.parse(cached) as TmdbTarget | null;
  } catch {
    return undefined;
  }
}

function writeCachedTarget(key: string, target: TmdbTarget | null) {
  try {
    window.localStorage.setItem(`${TARGET_CACHE_PREFIX}${key}`, JSON.stringify(target));
  } catch {
    return;
  }
}

export async function resolveTmdbTarget(item: WatchSource): Promise<TmdbTarget | null> {
  if (item.tmdbTarget) return item.tmdbTarget;

  const mediaType = item.mediaFormat === "series" ? "tv" : "movie";
  const year = String(item.releaseYear ?? "").slice(0, 4);
  const cacheKey = `${item.type}:${mediaType}:${normalizeTitle(item.title)}:${year}`;
  const cached = readCachedTarget(cacheKey);

  if (cached !== undefined) return cached;

  const data = await requestCatalog<TmdbSearchResponse>("tmdb", "search/multi", {
    searchParams: new URLSearchParams({ query: item.title, language: getTmdbLanguage(), include_adult: "false", page: "1" }),
  });
  const candidates = (data.results ?? []).filter((result) => result.media_type === mediaType);
  const normalizedTitle = normalizeTitle(item.title);
  const getYear = (result: (typeof candidates)[number]) => (result.release_date || result.first_air_date || "").slice(0, 4);
  const match = candidates.find((result) => normalizeTitle(result.title || result.name || "") === normalizedTitle && (!year || getYear(result) === year))
    ?? candidates.find((result) => !year || getYear(result) === year)
    ?? candidates[0];
  const target = match ? { id: match.id, mediaType } satisfies TmdbTarget : null;

  writeCachedTarget(cacheKey, target);
  return target;
}

function readCachedDirectLinks(key: string): DirectWatchLink[] | undefined {
  try {
    const cached = window.localStorage.getItem(`${DIRECT_LINKS_CACHE_PREFIX}${key}`);
    if (!cached) return undefined;

    const { expiresAt, links } = JSON.parse(cached) as { expiresAt: number; links: DirectWatchLink[] };
    return Date.now() < expiresAt ? links : undefined;
  } catch {
    return undefined;
  }
}

function writeCachedDirectLinks(key: string, links: DirectWatchLink[], ttlMs: number) {
  try {
    window.localStorage.setItem(`${DIRECT_LINKS_CACHE_PREFIX}${key}`, JSON.stringify({ expiresAt: Date.now() + ttlMs, links }));
  } catch {
    return;
  }
}

async function fetchDirectLinks(target: TmdbTarget): Promise<DirectWatchLink[] | null> {
  const key = `${WATCH_REGION}:${target.mediaType}:${target.id}`;
  const cached = readCachedDirectLinks(key);
  if (cached) return cached;

  try {
    const show = await requestCatalog<StreamingAvailabilityShow>("streaming-availability", `shows/${target.mediaType}/${target.id}`, { searchParams: new URLSearchParams({ country: WATCH_REGION.toLowerCase() }) });
    const links = toDirectWatchLinks(show.streamingOptions?.[WATCH_REGION.toLowerCase()]);
    writeCachedDirectLinks(key, links, DIRECT_LINKS_TTL_MS);
    return links;
  } catch (error) {
    console.warn("Não foi possível buscar os links diretos.", error);
    return null;
  }
}

async function fetchAppleTvLink(target: TmdbTarget, item: WatchSource): Promise<DirectWatchLink[]> {
  const key = `itunes:${WATCH_REGION}:${target.mediaType}:${target.id}`;
  const cached = readCachedDirectLinks(key);
  if (cached) return cached;

  try {
    const isMovie = target.mediaType === "movie";
    const data = await requestCatalog<ItunesSearchResponse>("itunes", "search", {
      searchParams: new URLSearchParams({
        country: WATCH_REGION.toLowerCase(),
        entity: isMovie ? "movie" : "tvSeason",
        limit: "15",
        media: isMovie ? "movie" : "tvShow",
        term: item.title,
      }),
    });
    const link = pickItunesLink(data.results ?? [], item.title, item.releaseYear);
    const links: DirectWatchLink[] = link ? [{ kind: null, link, service: "appletv" }] : [];
    writeCachedDirectLinks(key, links, DIRECT_LINKS_TTL_MS);
    return links;
  } catch {
    return [];
  }
}

async function queryAniListLinks(search: string, year?: number) {
  const response = await fetch(ANILIST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: ANILIST_QUERY, variables: { search, year } }),
  });

  if (!response.ok) return null;

  const payload = await response.json() as { data?: { Media?: { externalLinks?: Array<StreamingLink & { type?: string }> } | null } };
  return payload.data?.Media?.externalLinks ?? null;
}

async function fetchOfficialAnimeLinks(item: WatchSource): Promise<StreamingLink[]> {
  const year = Number(String(item.releaseYear ?? "").slice(0, 4));
  const links = (Number.isFinite(year) && year > 0 ? await queryAniListLinks(item.title, year) : null)
    ?? await queryAniListLinks(item.title)
    ?? [];

  return links
    .filter((link) => link.type === "STREAMING" && link.url)
    .map(({ color, icon, site, url }) => ({ color, icon, site, url }));
}

function uniqueProviders(providers: WatchProvider[] = []) {
  const seen = new Set<number>();
  const unique = providers.filter((provider) => !seen.has(provider.provider_id) && seen.add(provider.provider_id));
  const baseNames = new Set(unique.filter((provider) => !/with ads/i.test(provider.provider_name)).map((provider) => provider.provider_name.split(" ")[0].toLowerCase()));

  return unique.filter((provider) => !/with ads/i.test(provider.provider_name) || !baseNames.has(provider.provider_name.split(" ")[0].toLowerCase()));
}

type BaseAvailability = {
  availability: WatchAvailability;
  region: WatchProviderRegion | undefined;
  target: TmdbTarget | null;
};

const AVAILABILITY_CACHE_PREFIX = "horizon:watch-availability:";
const AVAILABILITY_TTL_MS = 12 * 60 * 60 * 1000;
const baseCache = new Map<string, Promise<BaseAvailability>>();

function readCachedAvailability(key: string): WatchAvailability | undefined {
  try {
    const cached = window.localStorage.getItem(`${AVAILABILITY_CACHE_PREFIX}${key}`);
    if (!cached) return undefined;

    const { availability, expiresAt } = JSON.parse(cached) as { availability: WatchAvailability; expiresAt: number };
    return Date.now() < expiresAt ? availability : undefined;
  } catch {
    return undefined;
  }
}

function writeCachedAvailability(key: string, availability: WatchAvailability) {
  try {
    window.localStorage.setItem(`${AVAILABILITY_CACHE_PREFIX}${key}`, JSON.stringify({ availability, expiresAt: Date.now() + AVAILABILITY_TTL_MS }));
  } catch {
    return;
  }
}

function buildAvailability(item: WatchSource, region: WatchProviderRegion | undefined, directLinks: DirectWatchLink[], officialLinks: StreamingLink[]): WatchAvailability {
  const fallbackUrl = region?.link ?? null;
  const toOffers = (list: WatchProvider[] | undefined, kind: "buy" | "free" | "rent" | "subscription") => (
    toWatchOffers(uniqueProviders(list), kind, directLinks, item.title, fallbackUrl)
  );

  return {
    buy: toOffers(region?.buy, "buy"),
    free: toOffers([...(region?.free ?? []), ...(region?.ads ?? [])], "free"),
    officialLinks,
    rent: toOffers(region?.rent, "rent"),
    subscription: toOffers(region?.flatrate, "subscription"),
  };
}

async function loadBaseAvailability(item: WatchSource): Promise<BaseAvailability> {
  const target = await resolveTmdbTarget(item);
  const providers = target ? await requestCatalog<WatchProvidersResponse>("tmdb", `${target.mediaType}/${target.id}/watch/providers`) : null;
  const region = providers?.results?.[WATCH_REGION];

  return { availability: buildAvailability(item, region, [], []), region, target };
}

function getBaseAvailability(item: WatchSource) {
  const key = getWatchSourceKey(item);
  const cached = baseCache.get(key);
  if (cached) return cached;

  const request = loadBaseAvailability(item).catch((error) => {
    baseCache.delete(key);
    throw error;
  });
  baseCache.set(key, request);
  return request;
}

async function loadCompleteAvailability(item: WatchSource): Promise<WatchAvailability> {
  const { region, target } = await getBaseAvailability(item);
  const [fetchedLinks, officialLinks] = await Promise.all([
    target ? fetchDirectLinks(target) : Promise.resolve([]),
    item.type === "animes" ? fetchOfficialAnimeLinks(item).catch(() => []) : Promise.resolve([]),
  ]);
  const directLinks = fetchedLinks ?? [];
  const hasAppleTv = [...(region?.flatrate ?? []), ...(region?.rent ?? []), ...(region?.buy ?? [])]
    .some((provider) => getServiceKey(provider.provider_name) === "appletv");
  const needsAppleTvLink = target && hasAppleTv && !directLinks.some((link) => link.service === "appletv");
  const allDirectLinks = needsAppleTvLink ? [...directLinks, ...await fetchAppleTvLink(target, item)] : directLinks;
  const availability = buildAvailability(item, region, allDirectLinks, officialLinks);

  if (fetchedLinks) writeCachedAvailability(getWatchSourceKey(item), availability);
  return availability;
}

export function getProviderLogoUrl(provider: WatchProvider) {
  return provider.logo_path ? `https://image.tmdb.org/t/p/w92${provider.logo_path}` : "";
}

export function getWatchSourceKey(item: WatchSource) {
  return item.tmdbTarget
    ? `${WATCH_REGION}:tmdb:${item.tmdbTarget.mediaType}:${item.tmdbTarget.id}`
    : `${WATCH_REGION}:${item.type}:${item.mediaFormat ?? ""}:${normalizeTitle(item.title)}:${item.releaseYear ?? ""}`;
}

export function getCachedWatchAvailability(item: WatchSource) {
  return readCachedAvailability(getWatchSourceKey(item));
}

export async function fetchWatchAvailability(item: WatchSource) {
  return (await getBaseAvailability(item)).availability;
}

export function fetchCompleteWatchAvailability(item: WatchSource) {
  const key = getWatchSourceKey(item);
  const cached = availabilityCache.get(key);
  if (cached) return cached;

  const request = loadCompleteAvailability(item).catch((error) => {
    availabilityCache.delete(key);
    throw error;
  });
  availabilityCache.set(key, request);
  return request;
}
