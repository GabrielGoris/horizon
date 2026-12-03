import type { SyntheticEvent } from "react";

const preloadedBackdropUrls = new Set<string>();

export function getDossierBackdropUrl(url?: string) {
  if (!url) return undefined;

  return url.replace(/(image\.tmdb\.org\/t\/p\/)(?:original|w\d+)(\/)/, "$1w300$2");
}

export function preloadDossierBackdrop(url?: string) {
  const backdropUrl = getDossierBackdropUrl(url);

  if (!backdropUrl || preloadedBackdropUrls.has(backdropUrl) || typeof Image === "undefined") return;

  preloadedBackdropUrls.add(backdropUrl);
  const image = new Image();
  image.decoding = "async";
  image.src = backdropUrl;
}

const TMDB_IMAGE_HOST = "image.tmdb.org";
const TMDB_FALLBACK_HOST = "media.themoviedb.org";

export function resizeTmdbImage(url: string | undefined, size: "w185" | "w342" | "w500") {
  if (!url) return url;

  return url.replace(/(\/t\/p\/)(?:original|w\d+)(\/)/, `$1${size}$2`);
}

export function retryWithTmdbFallback(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  const source = image.getAttribute("src") ?? "";

  if (!source.includes(TMDB_IMAGE_HOST)) return false;

  image.src = source.replace(TMDB_IMAGE_HOST, TMDB_FALLBACK_HOST);
  return true;
}
