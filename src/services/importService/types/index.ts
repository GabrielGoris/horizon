import type { BookFormat, MediaFormat, MediaStatus, MediaType } from "../../../types/index.ts";

export type ImportSource = "anilist" | "goodreads" | "letterboxd" | "myanimelist";

export type ImportReview = {
  body: string;
  date?: string;
};

export type ImportEntry = {
  altTitles?: string[];
  anilistId?: number;
  author?: string;
  bookFormat?: BookFormat;
  completedAt?: string;
  cover?: string;
  isbn?: string;
  key: string;
  malId?: number;
  mediaFormat?: MediaFormat;
  pages?: number;
  rating?: number;
  review?: ImportReview;
  status: MediaStatus;
  title: string;
  tmdbId?: number;
  type: MediaType;
  volume?: number;
  year?: string;
};

export type ResolvedImportEntry = ImportEntry & {
  backdrop?: string;
  category?: string;
  cover?: string;
  creator?: string;
  description?: string;
  director?: string;
  episodes?: number;
  isMatched: boolean;
  meta?: string;
  runtimeMinutes?: string;
};

export type ImportUpdate = {
  completedAt?: string;
  entry: ResolvedImportEntry;
  existingCompletedAt?: string;
  existingRating?: string;
  itemId: string;
  rating?: number;
  status?: MediaStatus;
};

export type ImportPlan = {
  creates: ResolvedImportEntry[];
  unchanged: ResolvedImportEntry[];
  updates: ImportUpdate[];
};

export type ImportProgress = {
  done: number;
  phase: "importing" | "reading" | "resolving";
  total: number;
};

export type ImportResult = {
  created: number;
  failed: Array<{ message: string; title: string }>;
  reviews?: number;
  updated: number;
};
