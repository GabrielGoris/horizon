import type { CategoryPlacement, LayoutCategory } from '../../../../../utils/categoryLayout';

export type CategoryPlacementRowProps = {
  entry: LayoutCategory;
  isDisabled: boolean;
  isMainLimitReached: boolean;
  isSaving: boolean;
  onChange: (key: string, placement: CategoryPlacement) => void;
};
