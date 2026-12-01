import type { TmdbMediaType } from "../../types";

export type TmdbTarget = {
  id: number;
  mediaType: TmdbMediaType;
};

export type WatchProvider = {
  logo_path: string | null;
  provider_id: number;
  provider_name: string;
};

export type WatchProviderRegion = {
  ads?: WatchProvider[];
  buy?: WatchProvider[];
  flatrate?: WatchProvider[];
  free?: WatchProvider[];
  link?: string;
  rent?: WatchProvider[];
};

export type WatchProvidersResponse = {
  results?: Record<string, WatchProviderRegion>;
};

export type StreamingLink = {
  color: string | null;
  icon: string | null;
  site: string;
  url: string;
};

export type WatchOfferKind = "buy" | "free" | "rent" | "subscription";

export type WatchOffer = WatchProvider & {
  isDirect: boolean;
  url: string | null;
};

export type WatchAvailability = {
  buy: WatchOffer[];
  free: WatchOffer[];
  officialLinks: StreamingLink[];
  rent: WatchOffer[];
  subscription: WatchOffer[];
};

export type StreamingAvailabilityOption = {
  link?: string;
  service?: { id?: string; name?: string };
  type?: string;
};

export type StreamingAvailabilityShow = {
  streamingOptions?: Record<string, StreamingAvailabilityOption[] | undefined>;
};

export type DirectWatchLink = {
  kind: WatchOfferKind | null;
  link: string;
  service: string;
};

export type WatchSource = {
  mediaFormat?: "movie" | "series";
  releaseYear?: string;
  title: string;
  tmdbTarget?: TmdbTarget | null;
  type: "animes" | "movies";
};

export type ItunesResult = {
  collectionName?: string;
  collectionViewUrl?: string;
  releaseDate?: string;
  trackName?: string;
  trackViewUrl?: string;
};

export type ItunesSearchResponse = {
  results?: ItunesResult[];
};
