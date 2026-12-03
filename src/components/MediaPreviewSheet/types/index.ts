import type { ReactNode } from "react";
import type { QuickAddState } from "../../../hooks/useQuickAdd/types";
import type { WatchSource } from "../../../services/watchProvidersService/types";
import type { MediaItem } from "../../../types";

export type MediaPreviewSheetProps = {
  actions: ReactNode;
  context?: ReactNode;
  isLoadingDetails?: boolean;
  item: MediaItem;
  onClose: () => void;
  showRating?: boolean;
  watchSource?: WatchSource | null;
};

export type WantTooActionsProps = {
  item: MediaItem;
};

export type DismissButtonProps = {
  onDismiss: () => void;
};

export type QuickAddActionsProps = {
  onAdd: () => void;
  state: QuickAddState;
};
