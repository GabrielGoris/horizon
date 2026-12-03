import type { QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { MediaType } from "../../../types";

export type CatalogSearchSheetProps = {
  initialQuery: string;
  initialType: MediaType | null;
  onClose: () => void;
};

export type CatalogSelection = {
  target: QuickAddTarget;
  type: MediaType;
};
