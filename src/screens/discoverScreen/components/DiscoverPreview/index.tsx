import { CatalogPreviewSheet } from "../../../../components/CatalogPreviewSheet";
import { MediaPreviewSheet } from "../../../../components/MediaPreviewSheet";
import { DismissButton } from "../../../../components/MediaPreviewSheet/components/DismissButton";
import { WantTooActions } from "../../../../components/MediaPreviewSheet/components/WantTooActions";
import type { DiscoverPreviewProps } from "../../types";
import { getSelectionMedia } from "../../utils";
import { FriendStack } from "../FriendStack";

export function DiscoverPreview({ getQuickAddState, onClose, onDismiss, onQuickAdd, selection, type }: DiscoverPreviewProps) {
  const dismiss = (media: Parameters<DiscoverPreviewProps["onDismiss"]>[0]) => {
    onClose();
    onDismiss(media);
  };

  if (selection?.kind === "friends") {
    return (
      <MediaPreviewSheet
        actions={(
          <>
            <WantTooActions item={selection.entry.item} />
            <DismissButton onDismiss={() => dismiss(getSelectionMedia(selection, type))} />
          </>
        )}
        context={<FriendStack friendCount={selection.entry.friendCount} friends={selection.entry.friends} />}
        item={selection.entry.item}
        onClose={onClose}
      />
    );
  }

  if (selection?.kind === "trending") {
    return (
      <CatalogPreviewSheet
        extraActions={<DismissButton onDismiss={() => dismiss(getSelectionMedia(selection, type))} />}
        onClose={onClose}
        onQuickAdd={onQuickAdd}
        state={getQuickAddState(selection.target)}
        target={selection.target}
        type={type}
      />
    );
  }

  return null;
}
