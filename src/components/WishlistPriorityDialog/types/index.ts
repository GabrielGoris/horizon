import type { PriorityItem } from "../../../services/wishlistService/types";

export type WishlistPriorityDialogProps<T extends PriorityItem> = {
  collection: T[];
  item?: T;
  isSaving?: boolean;
  onCancel: () => void;
  onConfirm?: (position: number, removedIds?: string[]) => void | Promise<void>;
  onMoveItem?: (item: T, position: number) => void | Promise<void>;
  onRemoveItem?: (item: T) => void | Promise<void>;
};
