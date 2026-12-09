import type { MediaType } from "../../../types";

export type MediaDismissal = {
  created_at?: string;
  genres: string[];
  similar_keys: string[];
  id: string;
  item_key: string;
  media_type: MediaType;
  title: string;
};

export type DismissableMedia = {
  category?: string | null;
  igdbId?: number;
  mediaFormat?: "movie" | "series";
  tmdbTarget?: { id: number; mediaType: "movie" | "tv" } | null;
  releaseYear?: string | number | null;
  title: string;
  type: MediaType;
};
