import { Image } from "lucide-react";
import type { FriendsPopularCardProps } from "../../types";
import { FriendStack } from "../FriendStack";

export function FriendsPopularCard({ entry, onSelect }: FriendsPopularCardProps) {
  const { item } = entry;

  return (
    <button type="button" onClick={() => onSelect(entry)} className="group flex w-32 shrink-0 snap-start flex-col gap-2 text-left sm:w-40">
      <span className="block aspect-[2/3] w-full overflow-hidden bg-white/[0.04] shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
        {item.cover
          ? <img src={item.cover} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={22} /></span>}
      </span>
      <span className="line-clamp-2 text-sm font-semibold leading-tight text-white">{item.title}</span>
      <FriendStack friendCount={entry.friendCount} friends={entry.friends} />
    </button>
  );
}
