import { Link } from "react-router-dom";
import { useFriendSuggestions } from "../../hooks/useFriendSuggestions";
import { FriendshipActions } from "../FriendshipActions";
import { ProfileAvatar } from "../ProfileAvatar";
import type { FriendSuggestionsProps } from "./types";
import { t } from "../../i18n/index.ts";

export function FriendSuggestions({ friendships, title = t("social.suggestionsForYou") }: FriendSuggestionsProps) {
  const { isLoading, suggestions } = useFriendSuggestions();

  if (isLoading || suggestions.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-serif text-xl font-bold text-noir-champagne">{title}</h2>
      <div data-horizontal-scroll className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
        {suggestions.map((suggestion) => {
          const name = suggestion.display_name || suggestion.username;

          return (
            <article key={suggestion.user_id} className="flex w-44 shrink-0 snap-start flex-col items-center gap-3 rounded-xl border border-white/10 bg-[#1a1a1e] px-4 py-5 text-center">
              <Link to={`/u/${suggestion.username}`} className="flex flex-col items-center gap-3 transition hover:opacity-80">
                <ProfileAvatar avatarUrl={suggestion.avatar_url} name={name} size="md" />
                <span className="w-full min-w-0">
                  <strong className="block truncate text-sm text-white">{name}</strong>
                  <span className="block truncate font-mono text-[10px] text-neutral-500">@{suggestion.username}</span>
                </span>
              </Link>
              <span className="text-[11px] text-neutral-500">
                {suggestion.mutual_count > 0 ? (suggestion.mutual_count === 1 ? t("social.mutualFriendOne") : t("social.mutualFriends", { count: suggestion.mutual_count })) : t("social.novoNoHorizon")}
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                <FriendshipActions
                  isBusy={friendships.busyUserId === suggestion.user_id}
                  name={name}
                  relation={friendships.getRelation(suggestion.user_id)}
                  onAccept={() => void friendships.acceptRequest(suggestion.user_id)}
                  onRemove={() => void friendships.removeRelation(suggestion.user_id)}
                  onSend={() => void friendships.sendRequest(suggestion.user_id)}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
