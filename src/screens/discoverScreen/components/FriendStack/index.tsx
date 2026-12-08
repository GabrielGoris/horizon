import { ProfileAvatar } from "../../../../components/ProfileAvatar";
import type { FriendStackProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function FriendStack({ friendCount, friends }: FriendStackProps) {
  const label = friendCount === 1 ? t("discover.k1Amigo") : t("discover.friendsCount", { count: friendCount });

  return (
    <span className="flex items-center gap-2">
      <span className="flex -space-x-2">
        {friends.slice(0, 3).map((friend) => <ProfileAvatar key={friend.user_id} avatarUrl={friend.avatar_url} name={friend.display_name || friend.username} size="xs" />)}
      </span>
      <span className="text-xs text-neutral-400">{label}</span>
    </span>
  );
}
