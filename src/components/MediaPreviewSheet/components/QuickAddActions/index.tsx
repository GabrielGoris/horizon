import { Check, Loader2, Plus } from "lucide-react";
import type { QuickAddActionsProps } from "../../types";
import { t } from "../../../../i18n/index.ts";

export function QuickAddActions({ onAdd, state }: QuickAddActionsProps) {
  if (state === "added" || state === "exists") {
    return (
      <span className="flex items-center gap-2 text-sm text-neutral-300">
        <Check size={16} className="text-noir-gold" /> {state === "added" ? t("dossier.adicionadaASuaFila") : t("dossier.jaEstaNaSuaBiblioteca")}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={state === "adding"}
      onClick={onAdd}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-50"
    >
      {state === "adding" ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Quero também
    </button>
  );
}
