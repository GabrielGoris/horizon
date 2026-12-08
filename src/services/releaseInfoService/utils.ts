import { getCountryName, getIntlLocale, t } from "../../i18n/index.ts";
import type { ReleaseInfo, ReleaseKind, TmdbReleaseDate, TmdbReleaseDatesResponse } from "./types/index.ts";

const THEATRICAL_TYPES = [3, 2];
const HOME_TYPES = [4, 5, 6];
const IN_THEATERS_DAYS = 120;
const DAY_MS = 24 * 60 * 60 * 1000;

function toDay(value?: string) {
  return value ? value.slice(0, 10) : "";
}

function earliest(dates: TmdbReleaseDate[], types: number[]) {
  return dates
    .filter((date) => types.includes(Number(date.type)) && toDay(date.release_date))
    .map((date) => toDay(date.release_date))
    .sort()[0] ?? "";
}

function getStatus(kind: ReleaseKind, date: string, homeDate: string, today: string): ReleaseInfo["status"] {
  if (date > today) return "upcoming";
  if (kind !== "theatrical") return "released";
  if (homeDate && homeDate <= today) return "released";

  const daysSince = (Date.parse(today) - Date.parse(date)) / DAY_MS;
  return daysSince <= IN_THEATERS_DAYS ? "in_theaters" : "released";
}

export function pickMovieRelease(response: TmdbReleaseDatesResponse, today: string, country = "BR"): ReleaseInfo | null {
  const countries = response.results ?? [];
  const brazil = countries.find((entry) => entry.iso_3166_1 === country)?.release_dates ?? [];
  const brazilTheatrical = earliest(brazil, THEATRICAL_TYPES);
  const brazilHome = earliest(brazil, HOME_TYPES);

  if (brazilTheatrical) return { date: brazilTheatrical, kind: "theatrical", region: country, status: getStatus("theatrical", brazilTheatrical, brazilHome, today) };
  if (brazilHome) return { date: brazilHome, kind: "digital", region: country, status: getStatus("digital", brazilHome, "", today) };

  const all = countries.flatMap((country) => country.release_dates ?? []);
  const worldTheatrical = earliest(all, THEATRICAL_TYPES);
  if (worldTheatrical) return { date: worldTheatrical, kind: "theatrical", region: "world", status: getStatus("theatrical", worldTheatrical, earliest(all, HOME_TYPES), today) };

  const worldAny = earliest(all, [1, 2, 3, 4, 5, 6]);
  return worldAny ? { date: worldAny, kind: "digital", region: "world", status: getStatus("digital", worldAny, "", today) } : null;
}

export function pickSeriesRelease(firstAirDate: string | undefined, today: string): ReleaseInfo | null {
  const date = toDay(firstAirDate);
  return date ? { date, kind: "first_air", region: "world", status: date > today ? "upcoming" : "released" } : null;
}

export function getReleaseLabel(info: ReleaseInfo) {
  const country = info.region === "world" ? "" : getCountryName(info.region);
  if (info.kind === "first_air") return info.status === "upcoming" ? t("release.premieres") : t("release.firstAired");
  if (info.kind === "theatrical") return country ? t("release.theatricalLocal", { country }) : t("release.theatricalWorld");

  return country ? t("release.releaseLocal", { country }) : t("release.release");
}

export function getReleaseStatusLabel(info: ReleaseInfo) {
  if (info.status === "upcoming") return info.kind === "theatrical" ? t("release.upcomingTheaters") : t("release.upcoming");
  if (info.status === "in_theaters") return t("release.inTheaters");

  return t("release.released");
}

export function formatReleaseDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  if (!year || !month || !day) return date;

  return new Date(year, month - 1, day).toLocaleDateString(getIntlLocale(), { day: "numeric", month: "short", year: "numeric" });
}

export function getTodayKey(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
