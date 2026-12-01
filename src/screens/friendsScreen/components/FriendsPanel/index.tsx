import { FriendshipActions } from "../../../../components/FriendshipActions";
import { UserRow } from "../../../../components/UserRow";
import type { FriendsPanelProps } from "../types";

export function FriendsPanel({ emptyMessage, friendships, profiles, title }: FriendsPanelProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <h2 className="border-b border-white/5 px-5 py-4 text-sm font-bold text-white">{title}</h2>
      {profiles.length === 0 ? (
        <p className="px-5 py-6 text-sm text-neutral-500">{emptyMessage}</p>
      ) : profiles.map((profile) => (
        <UserRow
          key={profile.user_id}
          profile={profile}
          actions={(
            <FriendshipActions
              isBusy={friendships.busyUserId === profile.user_id}
              name={profile.display_name || profile.username}
              relation={friendships.getRelation(profile.user_id)}
              onAccept={() => void friendships.acceptRequest(profile.user_id)}
              onRemove={() => void friendships.removeRelation(profile.user_id)}
              onSend={() => void friendships.sendRequest(profile.user_id)}
            />
          )}
        />
      ))}
    </section>
  );
}
