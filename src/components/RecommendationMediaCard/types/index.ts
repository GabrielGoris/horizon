import type { RecommendationWithProfile } from "../../../services/recommendationService/types";

export type RecommendationMediaCardProps = {
  onOpen: (recommendation: RecommendationWithProfile) => void;
  recommendation: RecommendationWithProfile;
};
