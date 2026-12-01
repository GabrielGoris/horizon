import { RecommendationDialog } from "../../../../components/RecommendationDialog";
import { PendingRecommendationsModal } from "../PendingRecommendationsModal";
import type { RecommendationOverlaysProps } from "../types";

export function RecommendationOverlays({ inbox, isModalOpen, onDismissModal }: RecommendationOverlaysProps) {
  return (
    <>
      {isModalOpen && (
        <PendingRecommendationsModal
          recommendations={inbox.recommendations}
          onClose={onDismissModal}
          onOpenRecommendation={inbox.open}
        />
      )}
      {inbox.selected && (
        <RecommendationDialog
          recommendation={inbox.selected}
          isBusy={inbox.isBusy}
          onAccept={(status) => void inbox.accept(status)}
          onClose={inbox.close}
          onDecline={() => void inbox.decline()}
        />
      )}
    </>
  );
}
