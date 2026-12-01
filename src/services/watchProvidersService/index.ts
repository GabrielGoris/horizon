import { requestCatalog } from "../catalogProxy";
import type { TmdbSearchResponse } from "../types";
import type { DirectWatchLink, ItunesSearchResponse, StreamingAvailabilityShow, StreamingLink, TmdbTarget, WatchAvailability, WatchProvider, WatchProvidersResponse, WatchSource } from "./types";
import { getServiceKey, pickItunesLink, toDirectWatchLinks, toWatchOffers } from "./utils";

const WATCH_REGION = "BR";
const TARGET_CACHE_PREFIX = "horizon:tmdb-target:";
const DIRECT_LINKS_CACHE_PREFIX = "horizon:watch-links:";
const DIRECT_LINKS_TTL_MS = 3 * 24 * 60 * 60 * 1000;
const DIRECT_LINKS_RETRY_MS = 6 * 60 * 60 * 1000;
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

async function resolveTmdbTarget(item: WatchSource): Promise<TmdbTarget | null> {
  if (item.tmdbTarget) return item.tmdbTarget;

  const mediaType = item.mediaFormat === "series" ? "tv" : "movie";
  const year = String(item.releaseYear ?? "").slice(0, 4);
  const cacheKey = `${item.type}:${mediaType}:${normalizeTitle(item.title)}:${year}`;
  const cached = readCachedTarget(cacheKey);

  if (cached !== undefined) return cached;

  const data = await requestCatalog<TmdbSearchResponse>("tmdb", "search/multi", {
    searchParams: new URLSearchParams({ query: item.title, language: "pt-BR", include_adult: "false", page: "1" }),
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

async function fetchDirectLinks(target: TmdbTarget): Promise<DirectWatchLink[]> {
  const key = `${target.mediaType}:${target.id}`;
  const cached = readCachedDirectLinks(key);
  if (cached) return cached;

  try {
    const show = await requestCatalog<StreamingAvailabilityShow>("streaming-availability", `shows/${target.mediaType}/${target.id}`);
    const links = toDirectWatchLinks(show.streamingOptions?.br);
    writeCachedDirectLinks(key, links, DIRECT_LINKS_TTL_MS);
    return links;
  } catch {
    writeCachedDirectLinks(key, [], DIRECT_LINKS_RETRY_MS);
    return [];
  }
}

async function fetchAppleTvLink(target: TmdbTarget, item: WatchSource): Promise<DirectWatchLink[]> {
  const key = `itunes:${target.mediaType}:${target.id}`;
  const cached = readCachedDirectLinks(key);
  if (cached) return cached;

  try {
    const isMovie = target.mediaType === "movie";
    const data = await requestCatalog<ItunesSearchResponse>("itunes", "search", {
      searchParams: new URLSearchParams({
        country: "br",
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
    writeCachedDirectLinks(key, [], DIRECT_LINKS_RETRY_MS);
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

async function loadWatchAvailability(item: WatchSource): Promise<WatchAvailability> {
  const [target, officialLinks] = await Promise.all([
    resolveTmdbTarget(item),
    item.type === "animes" ? fetchOfficialAnimeLinks(item).catch(() => []) : Promise.resolve([]),
  ]);
  const [providers, directLinks] = target
    ? await Promise.all([
      requestCatalog<WatchProvidersResponse>("tmdb", `${target.mediaType}/${target.id}/watch/providers`),
      fetchDirectLinks(target),
    ])
    : [null, []];
  const region = providers?.results?.[WATCH_REGION];
  const fallbackUrl = region?.link ?? null;
  const hasAppleTv = [...(region?.flatrate ?? []), ...(region?.rent ?? []), ...(region?.buy ?? [])]
    .some((provider) => getServiceKey(provider.provider_name) === "appletv");
  const needsAppleTvLink = target && hasAppleTv && !directLinks.some((link) => link.service === "appletv");
  const allDirectLinks = needsAppleTvLink ? [...directLinks, ...await fetchAppleTvLink(target, item)] : directLinks;
  const toOffers = (list: WatchProvider[] | undefined, kind: "buy" | "free" | "rent" | "subscription") => (
    toWatchOffers(uniqueProviders(list), kind, allDirectLinks, item.title, fallbackUrl)
  );

  return {
    buy: toOffers(region?.buy, "buy"),
    free: toOffers([...(region?.free ?? []), ...(region?.ads ?? [])], "free"),
    officialLinks,
    rent: toOffers(region?.rent, "rent"),
    subscription: toOffers(region?.flatrate, "subscription"),
  };
}

export function getProviderLogoUrl(provider: WatchProvider) {
  return provider.logo_path ? `https://image.tmdb.org/t/p/w92${provider.logo_path}` : "";
}

export function getWatchSourceKey(item: WatchSource) {
  return item.tmdbTarget
    ? `tmdb:${item.tmdbTarget.mediaType}:${item.tmdbTarget.id}`
    : `${item.type}:${item.mediaFormat ?? ""}:${normalizeTitle(item.title)}:${item.releaseYear ?? ""}`;
}

export function fetchWatchAvailability(item: WatchSource) {
  const key = getWatchSourceKey(item);
  const cached = availabilityCache.get(key);
  if (cached) return cached;

  const request = loadWatchAvailability(item).catch((error) => {
    availabilityCache.delete(key);
    throw error;
  });
  availabilityCache.set(key, request);
  return request;
}
