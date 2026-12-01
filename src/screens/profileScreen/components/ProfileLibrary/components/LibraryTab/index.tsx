import type { LibraryTabProps } from "../../types";

export function LibraryTab({ isActive, onSelect, tab }: LibraryTabProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(tab.key)}
      style={!isActive && tab.accentColor ? { color: tab.accentColor } : undefined}
      className={`flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition ${isActive ? "border-noir-gold/40 bg-noir-gold/10 text-noir-champagne" : "border-white/10 text-neutral-500 hover:text-white"}`}
    >
      {tab.icon}
      {tab.label}
      <span className="text-neutral-600">{tab.count}</span>
    </button>
  );
}
