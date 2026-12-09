import type { MediaItem } from "../../../types";

export type HorizonRatingProps = {
  className?: string;
  item: Pick<MediaItem, "releaseYear" | "title" | "type">;
  refreshKey?: unknown;
};
