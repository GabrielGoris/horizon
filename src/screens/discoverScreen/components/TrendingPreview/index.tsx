import { MediaPreviewSheet } from "../../../../components/MediaPreviewSheet";
import { QuickAddActions } from "../../../../components/MediaPreviewSheet/components/QuickAddActions";
import { useCatalogPreview } from "../../hooks/useCatalogPreview";
import type { TrendingPreviewProps } from "../../types";

export function TrendingPreview({ onClose, onQuickAdd, state, target, type }: TrendingPreviewProps) {
  const { isLoading, item } = useCatalogPreview(target, type);
  const watchSource = target.kind === "movie" && (type === "movies" || type === "animes")
    ? { releaseYear: target.result.releaseYear, title: target.result.title, tmdbTarget: { id: target.result.id, mediaType: target.result.mediaType }, type }
    : null;

  return (
    <MediaPreviewSheet
      actions={<QuickAddActions state={state} onAdd={() => onQuickAdd(target)} />}
      isLoadingDetails={isLoading}
      item={item}
      onClose={onClose}
      watchSource={watchSource}
    />
  );
}
