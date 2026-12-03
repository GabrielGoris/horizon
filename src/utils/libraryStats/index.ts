import type { MediaItem, MediaType } from "../../types/index.ts";

export type TypeStats = {
  averageRating: number | null;
  completed: number;
  inProgress: number;
  queue: number;
  total: number;
};

export type LibraryStats = {
  completedByYear: Array<{ count: number; year: number }>;
  episodes: number;
  hoursPlayed: number;
  minutesWatched: number;
  pagesRead: number;
  topGenres: Array<{ count: number; genre: string }>;
  topRated: MediaItem[];
  total: number;
  totalCompleted: number;
  byType: Record<MediaType, TypeStats>;
};

const MEDIA_TYPES: MediaType[] = ["animes", "movies", "games", "books"];

function toNumber(value: unknown) {
  const number = Number.parseFloat(String(value ?? "").replace(",", "."));
  return Number.isFinite(number) ? number : 0;
}

export function parseRuntimeMinutes(value: unknown) {
  const text = String(value ?? "").toLowerCase();
  if (!text.trim()) return 0;

  const hours = Number(text.match(/(\d+)\s*h/)?.[1] ?? 0);
  const minutes = Number(text.match(/(\d+)\s*min/)?.[1] ?? 0);

  if (hours || minutes) return hours * 60 + minutes;

  return Math.max(0, Math.round(toNumber(text)));
}

export function getCompletionYear(item: MediaItem) {
  const explicit = Number(item.completed_year);
  if (Number.isInteger(explicit) && explicit > 1900) return explicit;

  const date = item.completed_at || item.watched_at;
  const year = date ? Number(String(date).slice(0, 4)) : NaN;

  return Number.isInteger(year) && year > 1900 ? year : null;
}

export function getRating(item: MediaItem) {
  const rating = toNumber(item.rating);
  return rating > 0 ? rating : 0;
}

export function splitCategory(category: string | undefined) {
  return (category ?? "").split(/[,/|]/).map((genre) => genre.trim()).filter(Boolean);
}

function emptyTypeStats(): TypeStats {
  return { averageRating: null, completed: 0, inProgress: 0, queue: 0, total: 0 };
}

export function computeLibraryStats(items: MediaItem[]): LibraryStats {
  const byType = Object.fromEntries(MEDIA_TYPES.map((type) => [type, emptyTypeStats()])) as Record<MediaType, TypeStats>;
  const ratingSums = Object.fromEntries(MEDIA_TYPES.map((type) => [type, { count: 0, sum: 0 }])) as Record<MediaType, { count: number; sum: number }>;
  const years = new Map<number, number>();
  const genres = new Map<string, number>();
  let episodes = 0;
  let hoursPlayed = 0;
  let minutesWatched = 0;
  let pagesRead = 0;

  items.forEach((item) => {
    const stats = byType[item.type];
    if (!stats) return;

    stats.total += 1;
    if (item.status === "in_progress") stats.inProgress += 1;
    if (item.status === "queue") stats.queue += 1;

    const rating = getRating(item);
    if (rating) {
      ratingSums[item.type].sum += rating;
      ratingSums[item.type].count += 1;
    }

    if (item.status !== "complete") return;

    stats.completed += 1;
    splitCategory(item.category).forEach((genre) => genres.set(genre, (genres.get(genre) ?? 0) + 1));

    const year = getCompletionYear(item);
    if (year) years.set(year, (years.get(year) ?? 0) + 1);

    if (item.type === "books") pagesRead += toNumber(item.page_count ?? item.pages);
    if (item.type === "games") hoursPlayed += toNumber(item.hours_played) || toNumber(item.campaign_hours);
    if (item.type === "movies" || item.type === "animes") {
      if (item.media_format === "series") episodes += toNumber(item.episode_count);
      else minutesWatched += parseRuntimeMinutes(item.runtime_minutes);
    }
  });

  MEDIA_TYPES.forEach((type) => {
    const { count, sum } = ratingSums[type];
    byType[type].averageRating = count ? Math.round((sum / count) * 10) / 10 : null;
  });

  return {
    byType,
    completedByYear: [...years.entries()].map(([year, count]) => ({ count, year })).sort((first, second) => first.year - second.year),
    episodes: Math.round(episodes),
    hoursPlayed: Math.round(hoursPlayed),
    minutesWatched,
    pagesRead: Math.round(pagesRead),
    topGenres: [...genres.entries()].map(([genre, count]) => ({ count, genre })).sort((first, second) => second.count - first.count || first.genre.localeCompare(second.genre)).slice(0, 8),
    topRated: items.filter((item) => getRating(item) > 0).sort((first, second) => getRating(second) - getRating(first) || first.title.localeCompare(second.title)).slice(0, 5),
    total: items.length,
    totalCompleted: MEDIA_TYPES.reduce((total, type) => total + byType[type].completed, 0),
  };
}

export function getRetrospectiveYears(items: MediaItem[]) {
  return [...new Set(items.filter((item) => item.status === "complete").map(getCompletionYear).filter((year): year is number => year !== null))].sort((first, second) => second - first);
}

export function computeRetrospective(items: MediaItem[], year: number) {
  const completed = items.filter((item) => item.status === "complete" && getCompletionYear(item) === year);
  const stats = computeLibraryStats(completed);
  const months = new Map<number, number>();

  completed.forEach((item) => {
    const date = item.completed_at || item.watched_at;
    const month = date && String(date).slice(0, 4) === String(year) ? Number(String(date).slice(5, 7)) : NaN;
    if (month >= 1 && month <= 12) months.set(month, (months.get(month) ?? 0) + 1);
  });

  const busiestMonth = [...months.entries()].sort((first, second) => second[1] - first[1] || first[0] - second[0])[0];

  return {
    busiestMonth: busiestMonth ? { count: busiestMonth[1], month: busiestMonth[0] } : null,
    completed,
    stats,
    year,
  };
}
