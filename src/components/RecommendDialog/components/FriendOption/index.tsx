import { HorizonCheckbox } from "../../../HorizonCheckbox";
import { ProfileAvatar } from "../../../ProfileAvatar";
import type { FriendOptionProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function FriendOption({ isSelected, onToggle, profile }: FriendOptionProps) {
  const name = profile.display_name || profile.username;

  return (
    <label className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${isSelected ? "border-noir-gold/40 bg-noir-gold/[0.08]" : "border-white/10 bg-[#101012] hover:border-white/20"}`}>
      <ProfileAvatar avatarUrl={profile.avatar_url} name={name} />
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-sm text-white">{name}</strong>
        <span className="block truncate font-mono text-[10px] text-neutral-500">@{profile.username}</span>
      </span>
      <HorizonCheckbox checked={isSelected} onChange={() => onToggle(profile.user_id)} aria-label={t("social.recommendTo", { name })} />
    </label>
  );
}
