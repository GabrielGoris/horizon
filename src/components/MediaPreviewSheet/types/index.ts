import type { ReactNode } from "react";
import type { MediaItem } from "../../../types";

export type MediaPreviewSheetProps = {
  context?: ReactNode;
  item: MediaItem;
  onClose: () => void;
  showRating?: boolean;
};
