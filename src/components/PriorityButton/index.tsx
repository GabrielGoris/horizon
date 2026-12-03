import { ListPlus } from "lucide-react";
import type { PriorityButtonProps } from "./types";

export function PriorityButton({ className = "right-3 top-3", onClick }: PriorityButtonProps) {
  return (
    <button
      type="button"
      data-card-action
      aria-label="Editar lista de prioridade"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={`absolute z-30 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#131315]/90 text-noir-champagne opacity-0 shadow-lg transition-all hover:border-noir-gold/50 hover:text-noir-gold group-hover:opacity-100 md:bg-[#131315]/80 md:backdrop-blur-md ${className}`}
    >
      <ListPlus size={15} />
    </button>
  );
}
