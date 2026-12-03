import type { StatTileProps } from "../../types";

export function StatTile({ hint, icon, label, value }: StatTileProps) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-5">
      <span className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500"><span className="text-noir-gold">{icon}</span>{label}</span>
      <strong className="font-serif text-3xl font-extrabold text-white">{value}</strong>
      {hint && <span className="text-xs text-neutral-500">{hint}</span>}
    </div>
  );
}
