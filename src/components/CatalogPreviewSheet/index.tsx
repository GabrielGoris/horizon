import { useCatalogPreview } from "../../hooks/useCatalogPreview";
import { MediaPreviewSheet } from "../MediaPreviewSheet";
import { QuickAddActions } from "../MediaPreviewSheet/components/QuickAddActions";
import type { CatalogPreviewSheetProps } from "./types";

export function CatalogPreviewSheet({ extraActions, onClose, onQuickAdd, state, target, type }: CatalogPreviewSheetProps) {
  const { isLoading, item } = useCatalogPreview(target, type);
  const watchSource = target.kind === "movie" && (type === "movies" || type === "animes")
    ? { releaseYear: target.result.releaseYear, title: target.result.title, tmdbTarget: { id: target.result.id, mediaType: target.result.mediaType }, type }
    : null;

  return (
    <MediaPreviewSheet
      actions={<><QuickAddActions state={state} onAdd={() => onQuickAdd(target)} />{extraActions}</>}
      isLoadingDetails={isLoading}
      item={item}
      onClose={onClose}
      watchSource={watchSource}
    />
  );
}
