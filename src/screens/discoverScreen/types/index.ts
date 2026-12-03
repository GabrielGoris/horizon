import type { ReactNode } from "react";
import type { QuickAddState, QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { FriendsPopularMedia } from "../../../services/discoverService/types";
import type { Profile } from "../../../services/profileService/types";
import type { MediaType } from "../../../types";

export type DiscoverSection<T> = {
  items: T[];
  status: "error" | "loading" | "ready";
};

export type DiscoverData = {
  friends: DiscoverSection<FriendsPopularMedia>;
  trending: DiscoverSection<QuickAddTarget>;
};

export type DiscoverRowProps = {
  children: ReactNode;
  emptyMessage: string;
  isEmpty: boolean;
  status: DiscoverSection<unknown>["status"];
  subtitle: string;
  title: string;
};

export type FriendsPopularCardProps = {
  entry: FriendsPopularMedia;
  onSelect: (entry: FriendsPopularMedia) => void;
};

export type TrendingCardProps = {
  onQuickAdd: (target: QuickAddTarget) => void;
  state: QuickAddState;
  target: QuickAddTarget;
};

export type FriendStackProps = {
  friendCount: number;
  friends: Profile[];
};

export type TrendingCopy = Record<MediaType, { subtitle: string; title: string } | null>;
