import type { ProfileSummary } from "../../../services/profileService/types";
import type { MediaItem } from "../../../types";

export type RecommendDialogProps = {
  item: MediaItem;
  onClose: () => void;
};

export type FriendOptionProps = {
  isSelected: boolean;
  onToggle: (userId: string) => void;
  profile: ProfileSummary;
};
