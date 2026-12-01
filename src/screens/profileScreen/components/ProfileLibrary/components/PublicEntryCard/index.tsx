import { Image } from "lucide-react";
import type { PublicEntryCardProps } from "../../types";

export function PublicEntryCard({ entry, list }: PublicEntryCardProps) {
  return (
    <article className="relative aspect-[2/3] overflow-hidden bg-[#1a1a1e] shadow-[0_3px_6px_rgba(0,0,0,0.55),0_8px_16px_rgba(0,0,0,0.25)]">
      {entry.cover_url
        ? <img src={entry.cover_url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        : <span className="absolute inset-0 flex items-center justify-center bg-white/[0.025] text-neutral-700"><Image size={28} /></span>}
      <span className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
      <span className="absolute left-3 top-3 rounded px-2 py-1 font-mono text-[8px] font-black uppercase tracking-widest text-black" style={{ backgroundColor: list.accent_color }}>
        {entry.status === "completed" ? list.completed_label : list.planned_label}
      </span>
      <strong className="absolute inset-x-0 bottom-0 line-clamp-2 break-words p-4 font-serif text-base font-bold leading-tight text-white">{entry.title}</strong>
    </article>
  );
}
