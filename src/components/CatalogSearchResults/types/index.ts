import type { QuickAddState, QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { MediaType } from "../../../types";

export type CatalogSearchResultsProps = {
  getQuickAddState: (target: QuickAddTarget) => QuickAddState;
  onOpen: (target: QuickAddTarget, type: MediaType) => void;
  onQuickAdd: (target: QuickAddTarget, type: MediaType) => void;
  query: string;
  types: MediaType[];
};

export type CatalogResultRowProps = {
  onOpen: () => void;
  onQuickAdd: () => void;
  state: QuickAddState;
  target: QuickAddTarget;
};
