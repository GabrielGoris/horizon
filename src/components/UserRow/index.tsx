import { Link } from "react-router-dom";
import { ProfileAvatar } from "../ProfileAvatar";
import type { UserRowProps } from "./types";

export function UserRow({ actions, profile, subtitle }: UserRowProps) {
  const name = profile.display_name || profile.username;

  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 px-5 py-4 last:border-b-0">
      <Link to={`/u/${profile.username}`} className="flex min-w-0 items-center gap-3 transition hover:opacity-80">
        <ProfileAvatar avatarUrl={profile.avatar_url} name={name} />
        <span className="min-w-0">
          <strong className="block truncate text-sm text-white">{name}</strong>
          <span className="block truncate font-mono text-[10px] text-neutral-500">@{profile.username}{subtitle ? ` · ${subtitle}` : ""}</span>
        </span>
      </Link>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
