import { Image } from "lucide-react";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../../../utils/mediaImages";
import type { FriendsPopularCardProps } from "../../types";
import { FriendStack } from "../FriendStack";

export function FriendsPopularCard({ className = "w-32 shrink-0 snap-start sm:w-40", entry, onSelect }: FriendsPopularCardProps) {
  const { item } = entry;

  return (
    <button type="button" onClick={() => onSelect(entry)} className={`group flex flex-col gap-2 text-left ${className}`}>
      <span className="block aspect-[2/3] w-full overflow-hidden bg-white/[0.04] shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
        {item.cover
          ? <img src={resizeTmdbImage(item.cover, "w342")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={22} /></span>}
      </span>
      <span className="line-clamp-2 text-sm font-semibold leading-tight text-white">{item.title}</span>
      <FriendStack friendCount={entry.friendCount} friends={entry.friends} />
    </button>
  );
}
