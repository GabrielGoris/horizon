import type { QuickAddTarget } from "../../../hooks/useQuickAdd/types";
import type { FriendsPopularMedia } from "../../../services/discoverService/types";
import type { MediaType } from "../../../types";
import type { DiscoverListSection } from "../../discoverScreen/types";

export type DiscoverListState = {
  friends: FriendsPopularMedia[];
  hasMore: boolean;
  isLoadingMore: boolean;
  key: string;
  page: number;
  status: "error" | "loading" | "ready";
  trending: QuickAddTarget[];
};

export type DiscoverListScreenProps = {
  section: DiscoverListSection;
  type: MediaType;
};
