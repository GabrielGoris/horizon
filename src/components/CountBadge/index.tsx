import type { CountBadgeProps } from "./types";

export function CountBadge({ className = "", count }: CountBadgeProps) {
  if (count <= 0) return null;

  return (
    <span aria-label={`${count} pendentes`} className={`flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-noir-gold px-1.5 font-mono text-[10px] font-black leading-none text-black ${className}`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}
