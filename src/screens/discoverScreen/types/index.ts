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
  seeAllTo?: string;
  emptyMessage: string;
  itemCount: number;
  isEmpty: boolean;
  status: DiscoverSection<unknown>["status"];
  subtitle: string;
  title: string;
};

export type FriendsPopularCardProps = {
  className?: string;
  entry: FriendsPopularMedia;
  onSelect: (entry: FriendsPopularMedia) => void;
};

export type TrendingCardProps = {
  className?: string;
  onOpen: (target: QuickAddTarget) => void;
  onQuickAdd: (target: QuickAddTarget) => void;
  state: QuickAddState;
  target: QuickAddTarget;
};

export type TrendingPreviewProps = {
  onClose: () => void;
  onQuickAdd: (target: QuickAddTarget) => void;
  state: QuickAddState;
  target: QuickAddTarget;
  type: MediaType;
};

export type DiscoverPreviewProps = {
  onClose: () => void;
  onQuickAdd: (target: QuickAddTarget) => void;
  getQuickAddState: (target: QuickAddTarget) => QuickAddState;
  selection: DiscoverSelection | null;
  type: MediaType;
};

export type DiscoverListSection = "friends" | "trending";

export type DiscoverSelection =
  | { entry: FriendsPopularMedia; kind: "friends" }
  | { kind: "trending"; target: QuickAddTarget };

export type FriendStackProps = {
  friendCount: number;
  friends: Profile[];
};

export type TrendingCopy = Record<MediaType, { subtitle: string; title: string } | null>;
