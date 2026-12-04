import type { BookFormat, MediaFormat, MediaType } from "../../../types";
import type { ProfileSummary } from "../../profileService/types";

export type RecommendationStatus = "pending" | "accepted" | "declined";

export type RecommendationMedia = {
  backdrop?: string;
  book_format?: BookFormat;
  campaign_hours?: string;
  category?: string;
  cover?: string;
  creator?: string;
  description?: string;
  director?: string;
  episode_count?: string;
  media_format?: MediaFormat;
  meta?: string;
  page_count?: string;
  release_year?: string;
  runtime_minutes?: string;
  season_count?: string;
  title: string;
  volume_number?: string;
};

export type Recommendation = {
  accepted_media_item_id: string | null;
  created_at: string;
  id: string;
  media: RecommendationMedia;
  media_type: MediaType;
  message: string;
  recipient_id: string;
  responded_at: string | null;
  sender_id: string;
  status: RecommendationStatus;
};

export type RecommendationDirection = "received" | "sent";

export type RecommendationWithProfile = Recommendation & {
  direction: RecommendationDirection;
  profile: ProfileSummary;
};

export type AcceptRecommendationResult = {
  mediaItemId: string;
  wasAlreadyInLibrary: boolean;
};

export type PendingRecommendationCounts = Partial<Record<MediaType, number>>;
