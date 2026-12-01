import type { RecommendationWithProfile } from "../../../services/recommendationService/types";
import type { MediaStatus } from "../../../types";

export type RecommendationDialogProps = {
  isBusy: boolean;
  onAccept: (status: MediaStatus) => void;
  onClose: () => void;
  onDecline: () => void;
  recommendation: RecommendationWithProfile;
};

export type AcceptActionsProps = Omit<RecommendationDialogProps, "onClose">;
