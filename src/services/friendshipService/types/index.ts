import type { Profile } from "../../profileService/types";

export type FriendshipStatus = "pending" | "accepted";

export type Friendship = {
  id: string;
  requester_id: string;
  addressee_id: string;
  status: FriendshipStatus;
  created_at: string;
  responded_at: string | null;
};

export type FriendshipRelation = "none" | "self" | "pending_sent" | "pending_received" | "friends";

export type FriendshipWithProfile = Friendship & {
  profile: Profile;
  relation: Exclude<FriendshipRelation, "none" | "self">;
};
