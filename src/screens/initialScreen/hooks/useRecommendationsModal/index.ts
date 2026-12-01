import { useState } from "react";
import type { RecommendationWithProfile } from "../../../../services/recommendationService/types";

const DISMISSED_STORAGE_KEY = "horizon:recommendations-modal-dismissed";

function readDismissedSignature() {
  try {
    return window.sessionStorage.getItem(DISMISSED_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function writeDismissedSignature(signature: string) {
  try {
    window.sessionStorage.setItem(DISMISSED_STORAGE_KEY, signature);
  } catch {
    return;
  }
}

export function useRecommendationsModal(recommendations: RecommendationWithProfile[], isActive: boolean) {
  const [dismissedSignature, setDismissedSignature] = useState(readDismissedSignature);
  const signature = recommendations.map((recommendation) => recommendation.id).sort().join(",");
  const dismissedIds = new Set(dismissedSignature.split(",").filter(Boolean));
  const hasNewRecommendation = recommendations.some((recommendation) => !dismissedIds.has(recommendation.id));

  const dismiss = () => {
    setDismissedSignature(signature);
    writeDismissedSignature(signature);
  };

  return {
    dismiss,
    isOpen: isActive && recommendations.length > 0 && hasNewRecommendation,
  };
}
