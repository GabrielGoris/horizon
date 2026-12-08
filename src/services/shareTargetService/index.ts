import { getTmdbLanguage, t } from "../../i18n/index.ts";
import { Capacitor, registerPlugin } from "@capacitor/core";
import type { QuickAddTarget } from "../../hooks/useQuickAdd/types";
import { buildQuickAddMedia } from "../../hooks/useQuickAdd/utils";
import type { MediaType } from "../../types";
import { requestCatalog } from "../catalogProxy";
import type { ResolvedShare, SharedContent, ShareTargetPlugin, TmdbFindResponse } from "./types";

const ShareTarget = registerPlugin<ShareTargetPlugin>("ShareTarget");

export function isShareTargetAvailable() {
  return Capacitor.getPlatform() === "android";
}

export async function consumePendingSharedText() {
  if (!isShareTargetAvailable()) return null;

  const { text } = await ShareTarget.consumePending();
  return text?.trim() || null;
}

export async function listenForSharedText(listener: (text: string) => void) {
  if (!isShareTargetAvailable()) return () => undefined;

  const handle = await ShareTarget.addListener("shared", ({ text }) => {
    if (text?.trim()) listener(text.trim());
  });

  return () => void handle.remove();
}

function tmdbTarget(id: number, mediaType: "movie" | "tv"): QuickAddTarget {
  return { kind: "movie", result: { category: "", cover: "", id, mediaType, meta: "", releaseYear: "", source: "tmdb", title: "" } };
}

async function resolveTmdbShare(target: QuickAddTarget): Promise<ResolvedShare> {
  const fields = await buildQuickAddMedia(target, "movies");
  const isAnime = /anima/i.test(fields.category ?? "") && fields.meta === "JP";
  const type: MediaType = isAnime ? "animes" : "movies";

  return { mode: "preview", target, type };
}

export async function resolveSharedContent(content: SharedContent): Promise<ResolvedShare> {
  if (content.kind === "search") return { mode: "search", query: content.query, type: content.type };

  if (content.kind === "steam") {
    return {
      mode: "preview",
      target: { kind: "game", result: { category: "", cover: "", id: content.appId, platform: "", releaseYear: "", source: "steam", title: "" } },
      type: "games",
    };
  }

  if (content.kind === "tmdb") return resolveTmdbShare(tmdbTarget(content.id, content.mediaType));

  const found = await requestCatalog<TmdbFindResponse>("tmdb", `find/${content.imdbId}`, {
    searchParams: new URLSearchParams({ external_source: "imdb_id", language: getTmdbLanguage() }),
  });
  const movie = found.movie_results?.[0];
  const show = found.tv_results?.[0];

  if (movie) return resolveTmdbShare(tmdbTarget(movie.id, "movie"));
  if (show) return resolveTmdbShare(tmdbTarget(show.id, "tv"));

  throw new Error(t("addMedia.naoEncontreiEssaObraNo"));
}
