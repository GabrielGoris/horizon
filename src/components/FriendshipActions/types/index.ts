import type { FriendshipRelation } from "../../../services/friendshipService/types";

export type FriendshipActionsProps = {
  isBusy: boolean;
  name: string;
  onAccept: () => void;
  onRemove: () => void;
  onSend: () => void;
  relation: FriendshipRelation;
};
