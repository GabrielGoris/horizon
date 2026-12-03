import { LibraryBig, MessageSquareQuote } from "lucide-react";
import type { ProfileSectionTabsProps } from "../types";

const TABS = [
  { icon: <LibraryBig size={14} />, key: "library", label: "Biblioteca" },
  { icon: <MessageSquareQuote size={14} />, key: "reviews", label: "Reviews" },
] as const;

export function ProfileSectionTabs({ active, onChange }: ProfileSectionTabsProps) {
  return (
    <div role="tablist" aria-label="Seções do perfil" className="flex gap-6 border-b border-white/5">
      {TABS.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={active === tab.key}
          onClick={() => onChange(tab.key)}
          className={`-mb-px flex items-center gap-2 border-b-2 pb-3 font-mono text-[10px] font-bold uppercase tracking-[0.16em] transition ${active === tab.key ? "border-noir-gold text-noir-champagne" : "border-transparent text-neutral-500 hover:text-white"}`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
