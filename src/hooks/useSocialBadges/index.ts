import { usePendingFriendRequests } from "../usePendingFriendRequests";
import { usePendingRecommendations } from "../usePendingRecommendations";

export function useSocialBadges() {
  const friends = usePendingFriendRequests();
  const recommendationCounts = usePendingRecommendations();
  const recommendations = Object.values(recommendationCounts).reduce((total, count) => total + (count ?? 0), 0);

  return {
    byKey: { friends, ...recommendationCounts } as Record<string, number>,
    total: friends + recommendations,
  };
}
