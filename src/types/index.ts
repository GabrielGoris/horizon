export type MediaType = 'animes' | 'movies' | 'games' | 'books';
export type BaseMediaStatus = 'complete' | 'dropped' | 'in_progress' | 'queue';
export type MediaStatusDetail = 'incomplete' | 'want_to_buy' | 'unplanned';
export type MediaStatus = BaseMediaStatus | MediaStatusDetail;
export type MediaFormat = 'movie' | 'series';
export type BookFormat = 'book' | 'manga' | 'comic';

export interface MediaItem {
  id: string;
  user_id?: string;
  external_id?: string;
  source?: string;
  title: string;
  creator: string;
  director?: string;
  category: string;
  cover: string;
  backdrop?: string;
  type: MediaType;
  media_format?: MediaFormat;
  book_format?: BookFormat;
  volume_number?: number | string;
  status: MediaStatus;
  releaseYear: string;
  meta: string;
  rating: string;
  description: string;
  created_at?: string;
  added_at?: string;
  completed_year?: number | string;
  watched_at?: string;
  completed_at?: string;
  page_count?: number | string;
  runtime_minutes?: number | string;
  season_count?: number | string;
  episode_count?: number | string;
  campaign_hours?: number | string;
  wishlist_position?: number | string;
  wishlist_added_at?: string;
  recommended_by?: string;
  pages?: number | string;
  hours_played?: number | string;
  completion_type?: string;
  progress?: {
    current: number;
    total: number;
    unit: string;
  };
}

export type CompletionRow = {
  rating?: number | string | null;
};

export type AudiovisualCompletionRow = CompletionRow & {
  watched_at?: string | null;
};

export type BookCompletionRow = CompletionRow & {
  finished_at?: string | null;
  pages?: number | string | null;
};

export type GameCompletionRow = CompletionRow & {
  finished_at?: string | null;
  hours_played?: number | string | null;
  completion_type?: string | null;
};

export type MediaItemRow = Omit<MediaItem, "releaseYear" | "rating" | "status" | "recommended_by"> & {
  recommended_by?: string | null;
  user_id?: string | null;
  external_id?: string | null;
  source?: string | null;
  release_year?: string | null;
  status: BaseMediaStatus;
  status_detail?: MediaStatusDetail | null;
  media_format?: MediaFormat | null;
  book_format?: BookFormat | null;
  volume_number?: number | string | null;
  added_at?: string | null;
  completed_year?: number | string | null;
  page_count?: number | string | null;
  runtime_minutes?: number | string | null;
  season_count?: number | string | null;
  episode_count?: number | string | null;
  campaign_hours?: number | string | null;
  wishlist_position?: number | string | null;
  wishlist_added_at?: string | null;
  rating?: string | number | null;
  audiovisual_completions?: AudiovisualCompletionRow[] | AudiovisualCompletionRow | null;
  book_completions?: BookCompletionRow[] | BookCompletionRow | null;
  game_completions?: GameCompletionRow[] | GameCompletionRow | null;
};
