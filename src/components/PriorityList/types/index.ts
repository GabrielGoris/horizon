import type { PriorityItem } from "../../../services/wishlistService/types";

export type PriorityListProps<T extends PriorityItem> = {
  items: T[];
  pendingItem?: T;
  isManagingList: boolean;
  isSaving?: boolean;
  onPositionPreview?: (position: number) => void;
  onMoveItem?: (item: T, position: number) => void | Promise<void>;
  onRemoveItem?: (item: T) => void | Promise<void>;
};

export type PriorityCoverProps = {
  item: PriorityItem;
  className: string;
};
