import type { FormActionsProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function FormActions({ isCatalogSelectionLoading, isSubmitting, onCancel, onSubmitWithPriority }: FormActionsProps) {
  return (
    <div className="shrink-0 border-t border-white/5 bg-[#1a1a1e] px-8 py-6">
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 text-xs font-bold uppercase tracking-wider text-neutral-400 transition-colors hover:text-white"
        >
          {t("addMedia.cancelar")}
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-noir-gold px-8 py-3 text-xs font-bold uppercase tracking-wider text-black shadow-lg shadow-noir-gold/20 transition-all hover:-translate-y-0.5 hover:bg-noir-champagne disabled:opacity-50 disabled:hover:transform-none"
        >
          {isCatalogSelectionLoading ? t("addMedia.carregandoDados") : isSubmitting ? t("addMedia.guardando") : t("addMedia.guardarObra")}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onSubmitWithPriority}
          className="rounded-lg border border-noir-gold/35 bg-noir-gold/10 px-8 py-3 text-xs font-bold uppercase tracking-wider text-noir-champagne transition-all hover:-translate-y-0.5 hover:border-noir-gold/60 hover:bg-noir-gold/15 disabled:opacity-50 disabled:hover:transform-none"
        >
          {isCatalogSelectionLoading ? t("addMedia.carregandoDados") : t("addMedia.adicionarAListaDePrioridade")}
        </button>
      </div>
    </div>
  );
}
