import type { ReactNode } from "react";
import type { FriendshipsState } from "../../../../hooks/useFriendships";
import type { Profile } from "../../../../services/profileService/types";

export type FriendsPanelProps = {
  emptyMessage: string;
  friendships: FriendshipsState;
  profiles: Profile[];
  title: ReactNode;
};

export type UserSearchProps = {
  friendships: FriendshipsState;
};
