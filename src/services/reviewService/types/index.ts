import type { BookFormat, MediaFormat, MediaStatus, MediaType } from "../../../types";

export type Review = {
  body: string;
  created_at: string;
  has_spoiler: boolean;
  id: string;
  media_item_id: string;
  updated_at: string;
  user_id: string;
  video_url: string | null;
};

export type ReviewMedia = {
  backdrop: string | null;
  book_format?: BookFormat | null;
  category: string | null;
  cover: string | null;
  creator: string | null;
  id: string;
  media_format: MediaFormat | null;
  rating: string | number | null;
  release_year: string | number | null;
  status: MediaStatus;
  title: string;
  type: MediaType;
  volume_number?: number | null;
};

export type ReviewAuthor = {
  avatar_url: string | null;
  display_name: string;
  is_supporter?: boolean;
  user_id: string;
  username: string;
};

export type ReviewEntry = {
  author: ReviewAuthor;
  media: ReviewMedia;
  review: Review;
};

export type ReviewInput = {
  body: string;
  hasSpoiler: boolean;
  mediaItemId: string;
  videoUrl: string;
};

export type ReviewVideo =
  | { kind: "youtube"; url: string; videoId: string }
  | { kind: "link"; platform: "Instagram" | "TikTok"; url: string };
