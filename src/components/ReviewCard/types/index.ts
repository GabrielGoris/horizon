import type { ReviewEntry, ReviewVideo } from "../../../services/reviewService/types";

export type ReviewCardProps = {
  entry: ReviewEntry;
  showAuthor?: boolean;
};

export type SpoilerTextProps = {
  hasSpoiler: boolean;
  text: string;
};

export type ReviewVideoEmbedProps = {
  video: ReviewVideo;
};
