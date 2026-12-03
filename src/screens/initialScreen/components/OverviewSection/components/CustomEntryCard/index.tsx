import { Image } from "lucide-react";
import { PriorityButton } from "../../../../../../components/PriorityButton";
import type { CustomEntryCardProps } from "../types";

export function CustomEntryCard({ category, entry, onPrioritize, onSelect, rank }: CustomEntryCardProps) {
  const cover = entry.cover_url || entry.photos[0]?.signed_url;

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={() => onSelect(category, entry)}
        className="media-card relative aspect-[2/3] w-full overflow-hidden border border-transparent bg-[#1a1a1e] text-left shadow-[0_3px_6px_rgba(0,0,0,0.55),0_8px_16px_rgba(0,0,0,0.25)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
      >
        {cover ? <img src={cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-85" /> : <span className="absolute inset-0 flex items-center justify-center bg-white/[0.025] text-neutral-700"><Image size={28} /></span>}
        <span className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
        {rank ? (
          <span className="absolute left-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg bg-noir-gold font-serif text-sm font-extrabold text-black shadow-lg">
            #{rank}
          </span>
        ) : (
          <span className="absolute left-3 top-3 rounded px-2 py-1 font-mono text-[8px] font-black uppercase tracking-widest text-black" style={{ backgroundColor: category.accent_color }}>
            {entry.status === "completed" ? category.completed_label : category.planned_label}
          </span>
        )}
        <strong className="absolute inset-x-0 bottom-0 line-clamp-2 break-words p-4 font-serif text-base font-bold leading-tight text-white">{entry.title}</strong>
      </button>
      {onPrioritize && entry.status === "planned" && <PriorityButton onClick={() => onPrioritize(category, entry)} />}
    </div>
  );
}
