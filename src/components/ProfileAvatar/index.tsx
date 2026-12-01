import type { ProfileAvatarProps } from "./types";

const SIZE_CLASSES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-10 w-10 text-sm",
  md: "h-16 w-16 text-2xl",
  lg: "h-24 w-24 text-4xl",
};

export function ProfileAvatar({ avatarUrl, name, size = "sm" }: ProfileAvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-noir-gold/30 bg-noir-gold/10 font-serif font-extrabold text-noir-champagne ${SIZE_CLASSES[size]}`}>
      {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : initial}
    </span>
  );
}
