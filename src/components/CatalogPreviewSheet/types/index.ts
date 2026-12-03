import type { ReactNode } from "react";
import type { QuickAddState, QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { MediaType } from "../../../types";

export type CatalogPreviewSheetProps = {
  extraActions?: ReactNode;
  onClose: () => void;
  onQuickAdd: (target: QuickAddTarget) => void;
  state: QuickAddState;
  target: QuickAddTarget;
  type: MediaType;
};
