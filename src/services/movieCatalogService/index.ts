import type { CreateMediaDTO } from "../../schemas/media";
import { CatalogCache } from "../catalogCache";
import { getTmdbLanguage } from "../../i18n/index.ts";
import { requestCatalog } from "../catalogProxy";
import { LOCAL_RESULTS_ENOUGH, searchLocalTmdb } from "../localCatalogService";
import type {
  MovieCatalogDetails,
  MovieCatalogResult,
  TmdbDetails,
  TmdbGenre,
  TmdbGenreResponse,
  TmdbMediaType,
  TmdbSearchItem,
  TmdbSearchResponse,
} from "../types";

const imageBaseUrl = "https://image.tmdb.org/t/p";
const searchCache = new CatalogCache<MovieCatalogResult[]>();
const animeSearchCache = new CatalogCache<MovieCatalogResult[]>();
const discoverCache = new CatalogCache<MovieCatalogResult[]>();
let genreCache: Record<TmdbMediaType, TmdbGenre[]> | null = null;

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getImageUrl(path: string | null | undefined, size: "w300" | "w500" | "w780" | "w1280") {
  return path ? `${imageBaseUrl}/${size}${path}` : "";
}

function getReleaseYear(item: Pick<TmdbSearchItem, "release_date" | "first_air_date">) {
  const date = item.release_date || item.first_air_date;

  return date?.slice(0, 4) ?? "";
}

function getOriginLabel(originCountry?: string[], originalLanguage?: string) {
  return originCountry?.[0] || originalLanguage?.toUpperCase() || "";
}

function getGenreNames(genres?: TmdbGenre[]) {
  return genres?.map((genre) => genre.name).filter(Boolean).slice(0, 3).join(", ") ?? "";
}

function getGenreNamesById(genreIds: number[] | undefined, genres: TmdbGenre[]) {
  if (!genreIds?.length) return "";

  const genresById = new Map(genres.map((genre) => [genre.id, genre.name]));

  return genreIds
    .map((genreId) => genresById.get(genreId))
    .filter((genre): genre is string => Boolean(genre))
    .slice(0, 3)
    .join(", ");
}

function getDirector(details: TmdbDetails, mediaType: TmdbMediaType) {
  if (mediaType === "tv") {
    return details.created_by?.map((person) => person.name).filter(Boolean).slice(0, 2).join(", ") ?? "";
  }

  return details.credits?.crew
    ?.filter((person) => person.job === "Director")
    .map((person) => person.name)
    .filter(Boolean)
    .slice(0, 2)
    .join(", ") ?? "";
}

function getCreator(details: TmdbDetails, mediaType: TmdbMediaType) {
  const companies = mediaType === "tv" ? details.networks || details.production_companies : details.production_companies;

  return companies?.map((company) => company.name).filter(Boolean).slice(0, 2).join(", ") ?? "";
}

function getRuntimeMinutes(details: TmdbDetails, mediaType: TmdbMediaType) {
  if (mediaType !== "movie") return "";

  return formatMinutes(details.runtime);
}

function getEpisodeCount(details: TmdbDetails) {
  if (details.number_of_episodes) return details.number_of_episodes;

  return details.seasons?.reduce((total, season) => total + (season.episode_count ?? 0), 0);
}

function formatMinutes(totalMinutes?: number) {
  if (!totalMinutes) return "";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (!hours) return `${minutes} min`;
  if (!minutes) return `${hours}h`;

  return `${hours}h ${minutes} min`;
}

async function requestTmdb<T>(endpoint: string, searchParams?: URLSearchParams, signal?: AbortSignal) {
  return requestCatalog<T>("tmdb", endpoint, { searchParams, signal });
}

async function getGenres() {
  if (genreCache) return genreCache;

  const [movieGenres, tvGenres] = await Promise.all([
    requestTmdb<TmdbGenreResponse>(
      "genre/movie/list",
      new URLSearchParams({ language: getTmdbLanguage() })
    ),
    requestTmdb<TmdbGenreResponse>(
      "genre/tv/list",
      new URLSearchParams({ language: getTmdbLanguage() })
    ),
  ]);

  genreCache = {
    movie: movieGenres.genres ?? [],
    tv: tvGenres.genres ?? [],
  };

  return genreCache;
}

function mapTmdbSearchItem(item: TmdbSearchItem, genres: Record<TmdbMediaType, TmdbGenre[]>): MovieCatalogResult | null {
  if (item.media_type !== "movie" && item.media_type !== "tv") return null;

  const title = item.title || item.name || "";

  if (!title) return null;

  return {
    id: item.id,
    source: "tmdb",
    mediaType: item.media_type,
    title,
    releaseYear: getReleaseYear(item),
    releaseDate: item.release_date || item.first_air_date || undefined,
    cover: getImageUrl(item.poster_path, "w500"),
    backdrop: getImageUrl(item.backdrop_path, "w300"),
    category: getGenreNamesById(item.genre_ids, genres[item.media_type]),
    meta: getOriginLabel(item.origin_country, item.original_language),
  };
}

function isAnimeSearchItem(item: TmdbSearchItem) {
  return item.genre_ids?.includes(16) ?? false;
}

function mapTmdbDetails(details: TmdbDetails, mediaType: TmdbMediaType): MovieCatalogDetails {
  const episodeCount = mediaType === "tv" ? getEpisodeCount(details) : undefined;

  return {
    id: details.id,
    source: "tmdb",
    mediaType,
    title: details.title || details.name || "",
    releaseYear: getReleaseYear(details),
    releaseDate: details.release_date || details.first_air_date || undefined,
    cover: getImageUrl(details.poster_path, "w500"),
    backdrop: getImageUrl(details.backdrop_path, "w300"),
    category: getGenreNames(details.genres),
    meta: getOriginLabel(details.origin_country, details.original_language),
    creator: getCreator(details, mediaType),
    director: getDirector(details, mediaType),
    description: details.overview ?? "",
    runtimeMinutes: getRuntimeMinutes(details, mediaType),
    seasonCount: mediaType === "tv" && details.number_of_seasons ? String(details.number_of_seasons) : "",
    episodeCount: episodeCount ? String(episodeCount) : "",
  };
}

async function searchTmdbTitles(query: string, signal: AbortSignal | undefined, animeOnly: boolean) {
  const normalizedQuery = normalizeSearchText(query);
  const targetCache = animeOnly ? animeSearchCache : searchCache;
  const cachedResults = targetCache.get(normalizedQuery);

  if (cachedResults) return cachedResults;

  const genresRequest = getGenres().catch((error) => {
    console.warn("Não foi possivel carregar gêneros da TMDB.", error);

    return { movie: [], tv: [] };
  });
  const localItems = await searchLocalTmdb(query, animeOnly);

  if (localItems.length >= LOCAL_RESULTS_ENOUGH) {
    const genres = await genresRequest;
    const localResults = localItems
      .map((item) => mapTmdbSearchItem(item, genres))
      .filter((item): item is MovieCatalogResult => Boolean(item))
      .slice(0, 20);

    targetCache.set(normalizedQuery, localResults);
    return localResults;
  }

  const [genres, data] = await Promise.all([
    genresRequest,
    requestTmdb<TmdbSearchResponse>(
      "search/multi",
      new URLSearchParams({
        query,
        language: getTmdbLanguage(),
        include_adult: "false",
        page: "1",
      }),
      signal
    ),
  ]);

  const results = (data.results ?? [])
    .filter((item) => !animeOnly || isAnimeSearchItem(item))
    .map((item) => mapTmdbSearchItem(item, genres))
    .filter((item): item is MovieCatalogResult => Boolean(item))
    .slice(0, 20);

  targetCache.set(normalizedQuery, results);

  return results;
}

export function searchMovies(query: string, signal?: AbortSignal) {
  return searchTmdbTitles(query, signal, false);
}

export function searchAnimes(query: string, signal?: AbortSignal) {
  return searchTmdbTitles(query, signal, true);
}

async function loadDiscoverList(cacheKey: string, endpoint: string, searchParams: URLSearchParams, mediaType: TmdbMediaType | null, filter: (item: TmdbSearchItem) => boolean) {
  const cached = discoverCache.get(cacheKey);
  if (cached) return cached;

  const [genres, data] = await Promise.all([
    getGenres().catch(() => ({ movie: [], tv: [] })),
    requestTmdb<TmdbSearchResponse>(endpoint, searchParams),
  ]);
  const results = (data.results ?? [])
    .map((item) => (mediaType ? { ...item, media_type: mediaType } : item))
    .filter(filter)
    .map((item) => mapTmdbSearchItem(item, genres))
    .filter((item): item is MovieCatalogResult => Boolean(item?.cover))
    .slice(0, 20);

  discoverCache.set(cacheKey, results);
  return results;
}

export function fetchTrendingMovies(page = 1) {
  return loadDiscoverList(
    `trending-movies:${page}`,
    "trending/all/week",
    new URLSearchParams({ language: getTmdbLanguage(), page: String(page) }),
    null,
    (item) => !(isAnimeSearchItem(item) && item.original_language === "ja"),
  );
}

export function fetchPopularAnimes(page = 1) {
  return loadDiscoverList(
    `popular-animes:${page}`,
    "discover/tv",
    new URLSearchParams({ language: getTmdbLanguage(), sort_by: "popularity.desc", with_genres: "16", with_original_language: "ja", include_adult: "false", page: String(page) }),
    "tv",
    () => true,
  );
}

export async function fetchSimilarTitles(id: number, mediaType: TmdbMediaType) {
  const data = await requestTmdb<TmdbSearchResponse>(`${mediaType}/${id}/recommendations`, new URLSearchParams({ language: getTmdbLanguage(), page: "1" }));

  return (data.results ?? [])
    .map((item) => ({ releaseYear: getReleaseYear(item), title: item.title || item.name || "" }))
    .filter((item) => item.title);
}

export async function getMovieDetails(movie: MovieCatalogResult, signal?: AbortSignal): Promise<MovieCatalogDetails> {
  const details = await requestTmdb<TmdbDetails>(
    `${movie.mediaType}/${movie.id}`,
    new URLSearchParams({
      language: getTmdbLanguage(),
      append_to_response: "credits",
    }),
    signal
  );

  return mapTmdbDetails(details, movie.mediaType);
}

export function applyMovieCatalogDetails(movie: MovieCatalogDetails): Partial<CreateMediaDTO> {
  return {
    title: movie.title,
    media_format: movie.mediaType === "tv" ? "series" : "movie",
    creator: movie.creator,
    director: movie.director,
    category: movie.category,
    cover: movie.cover,
    backdrop: movie.backdrop ?? "",
    release_year: movie.releaseYear,
    runtime_minutes: movie.runtimeMinutes,
    season_count: movie.seasonCount,
    episode_count: movie.episodeCount,
    meta: movie.meta,
    description: movie.description,
  };
}

export type TmdbImportMatch = {
  backdrop: string;
  category: string;
  cover: string;
  creator: string;
  description: string;
  director: string;
  isAnime: boolean;
  meta: string;
  releaseYear: string;
  runtimeMinutes: string;
  title: string;
};

const MAKING_OF_PATTERN = /\b(making of|behind the scenes|bastidores)\b/i;

function scoreImportCandidate(item: TmdbSearchItem, title: string, year?: string) {
  const normalizedTitle = normalizeSearchText(title);
  const candidateYear = Number((item.release_date ?? "").slice(0, 4));
  const wantedYear = Number(year);
  const sameTitle = [item.title, item.original_title].some((candidate) => candidate && normalizeSearchText(candidate) === normalizedTitle);
  const yearGap = candidateYear && wantedYear ? Math.abs(candidateYear - wantedYear) : null;

  if (!sameTitle && yearGap !== 0) return -1;
  if (yearGap !== null && yearGap > 1) return -1;

  return (sameTitle ? 100 : 0)
    + (yearGap === 0 ? 40 : yearGap === 1 ? 20 : 0)
    + Math.min(item.vote_count ?? 0, 5000) / 100
    - (MAKING_OF_PATTERN.test(`${item.title ?? ""} ${item.original_title ?? ""}`) ? 200 : 0);
}

export async function findTmdbMovieForImport(title: string, year?: string): Promise<TmdbImportMatch | null> {
  const data = await requestTmdb<TmdbSearchResponse>("search/multi", new URLSearchParams({ query: title, language: "en-US", include_adult: "false", page: "1" }));
  const best = (data.results ?? [])
    .filter((item) => item.media_type === "movie")
    .map((item) => ({ item, score: scoreImportCandidate(item, title, year) }))
    .filter((candidate) => candidate.score > 0)
    .sort((first, second) => second.score - first.score)[0]?.item;

  return best ? findTmdbMovieById(best.id, title) : null;
}

export async function findTmdbMovieById(id: number, fallbackTitle = ""): Promise<TmdbImportMatch | null> {
  const details = await requestTmdb<TmdbDetails>(`movie/${id}`, new URLSearchParams({ language: getTmdbLanguage(), append_to_response: "credits" }));
  const mapped = mapTmdbDetails(details, "movie");

  return {
    backdrop: mapped.backdrop ?? "",
    category: mapped.category,
    cover: mapped.cover,
    creator: mapped.creator,
    description: mapped.description,
    director: mapped.director,
    isAnime: Boolean(details.genres?.some((genre) => genre.id === 16)) && details.original_language === "ja",
    meta: mapped.meta,
    releaseYear: mapped.releaseYear,
    runtimeMinutes: mapped.runtimeMinutes,
    title: mapped.title || fallbackTitle,
  };
}
