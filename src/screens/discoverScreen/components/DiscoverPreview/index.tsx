import { MediaPreviewSheet } from "../../../../components/MediaPreviewSheet";
import { WantTooActions } from "../../../../components/MediaPreviewSheet/components/WantTooActions";
import type { DiscoverPreviewProps } from "../../types";
import { FriendStack } from "../FriendStack";
import { TrendingPreview } from "../TrendingPreview";

export function DiscoverPreview({ getQuickAddState, onClose, onQuickAdd, selection, type }: DiscoverPreviewProps) {
  if (selection?.kind === "friends") {
    return (
      <MediaPreviewSheet
        actions={<WantTooActions item={selection.entry.item} />}
        context={<FriendStack friendCount={selection.entry.friendCount} friends={selection.entry.friends} />}
        item={selection.entry.item}
        onClose={onClose}
      />
    );
  }

  if (selection?.kind === "trending") {
    return (
      <TrendingPreview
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
