import type { QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { MediaType } from "../../../types";

export type SharedContent =
  | { kind: "imdb"; imdbId: string }
  | { kind: "search"; query: string; type: MediaType | null }
  | { kind: "steam"; appId: number }
  | { kind: "tmdb"; id: number; mediaType: "movie" | "tv" };

export type ShareTargetPlugin = {
  addListener: (eventName: "shared", listener: (data: { text?: string | null }) => void) => Promise<{ remove: () => Promise<void> }>;
  consumePending: () => Promise<{ text?: string | null }>;
};

export type ResolvedShare =
  | { mode: "preview"; target: QuickAddTarget; type: MediaType }
  | { mode: "search"; query: string; type: MediaType | null };

export type TmdbFindResponse = {
  movie_results?: Array<{ id: number }>;
  tv_results?: Array<{ id: number }>;
};
