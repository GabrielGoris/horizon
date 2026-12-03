import type { MediaItem, MediaItemRow } from "../../../types";
import type { Profile } from "../../profileService/types";

export type FriendsPopularRow = {
  friend_count: number;
  friend_ids: string[];
  item: MediaItemRow;
};

export type FriendsPopularMedia = {
  friendCount: number;
  friends: Profile[];
  item: MediaItem;
};
