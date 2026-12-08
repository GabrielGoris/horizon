import { requestCatalog } from "../catalogProxy";
import type { TmdbDetails } from "../types";
import { getWatchSourceKey, resolveTmdbTarget } from "../watchProvidersService";
import type { WatchSource } from "../watchProvidersService/types";
import type { ReleaseInfo, TmdbReleaseDatesResponse } from "./types";
import { getCountry, getTmdbLanguage } from "../../i18n/index.ts";
import { getTodayKey, pickMovieRelease, pickSeriesRelease } from "./utils";

const releaseRequests = new Map<string, Promise<ReleaseInfo | null>>();

async function loadReleaseInfo(source: WatchSource) {
  const target = await resolveTmdbTarget(source);
  if (!target) return null;

  const today = getTodayKey();

  if (target.mediaType === "movie") {
    const response = await requestCatalog<TmdbReleaseDatesResponse>("tmdb", `movie/${target.id}/release_dates`);
    return pickMovieRelease(response, today, getCountry());
  }

  const details = await requestCatalog<TmdbDetails>("tmdb", `tv/${target.id}`, {
    searchParams: new URLSearchParams({ append_to_response: "credits", language: getTmdbLanguage() }),
  });
  return pickSeriesRelease(details.first_air_date, today);
}

export function fetchReleaseInfo(source: WatchSource) {
  const key = getWatchSourceKey(source);
  const cached = releaseRequests.get(key);
  if (cached) return cached;

  const request = loadReleaseInfo(source).catch((error) => {
    releaseRequests.delete(key);
    throw error;
  });
  releaseRequests.set(key, request);
  return request;
}
