import { Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import { CATEGORIES } from "../../screens/initialScreen/consts";
import type { MediaType } from "../../types";
import { CatalogPreviewSheet } from "../CatalogPreviewSheet";
import { CatalogSearchResults } from "../CatalogSearchResults";
import type { CatalogSearchSheetProps, CatalogSelection } from "./types";
import { t } from "../../i18n/index.ts";

const ALL_TYPES = CATEGORIES.map((category) => category.id);

export function CatalogSearchSheet({ initialQuery, initialType, onClose }: CatalogSearchSheetProps) {
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<MediaType | "all">(initialType ?? "all");
  const [selected, setSelected] = useState<CatalogSelection | null>(null);
  const types = useMemo(() => (filter === "all" ? ALL_TYPES : [filter]), [filter]);
  const quickAdd = useQuickAdd({ selectedType: null });

  useEffect(() => {
    const handleBack = (event: Event) => {
      if (selected) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      onClose();
    };

    window.addEventListener("horizon:back", handleBack, true);
    return () => window.removeEventListener("horizon:back", handleBack, true);
  }, [onClose, selected]);

  const chipClass = (isActive: boolean) => `flex h-8 shrink-0 items-center gap-2 rounded-lg border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition ${isActive ? "border-noir-gold/40 bg-noir-gold/10 text-noir-champagne" : "border-white/10 text-neutral-500 hover:text-white"}`;

  return (
    <div className="animate-dossier-overlay-in fixed inset-0 z-[70] flex justify-end bg-black/80 md:bg-black/75 md:backdrop-blur-[6px]">
      <button type="button" aria-label={t("addMedia.fecharBusca")} className="absolute inset-0 cursor-default" onMouseDown={onClose} />

      <aside role="dialog" aria-modal="true" aria-label={t("addMedia.adicionarAoHorizon")} className="animate-dossier-panel-in relative z-10 flex h-full w-full max-w-[430px] flex-col border-l border-white/10 bg-[#17171a] shadow-[-28px_0_80px_rgba(0,0,0,0.65)]">
        <header className="flex h-[70px] shrink-0 items-center justify-between border-b border-white/10 px-7">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-noir-gold">{t("addMedia.adicionarAoHorizon")}</span>
          <button type="button" onClick={onClose} aria-label={t("addMedia.fechar")} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white">
            <X size={18} />
          </button>
        </header>

        <div className="flex shrink-0 flex-col gap-3 border-b border-white/5 px-7 py-4">
          <div className="relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("addMedia.buscarFilmesAnimesJogosE")}
              className="h-11 w-full rounded-lg border border-white/10 bg-[#131315] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-neutral-600 focus:border-noir-gold"
            />
          </div>
          <div data-horizontal-scroll className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button type="button" onClick={() => setFilter("all")} className={chipClass(filter === "all")}>{t("addMedia.tudo")}</button>
            {CATEGORIES.map((category) => (
              <button key={category.id} type="button" onClick={() => setFilter(category.id)} className={chipClass(filter === category.id)}>
                {category.icon}
                {category.plural}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          <CatalogSearchResults
            getQuickAddState={quickAdd.getState}
            onOpen={(target, type) => setSelected({ target, type })}
            onQuickAdd={(target, type) => void quickAdd.quickAdd(target, type)}
            query={query}
            types={types}
          />
        </div>
      </aside>

      {selected && (
        <CatalogPreviewSheet
          onClose={() => setSelected(null)}
          onQuickAdd={(target) => void quickAdd.quickAdd(target, selected.type)}
          state={quickAdd.getState(selected.target)}
          target={selected.target}
          type={selected.type}
        />
      )}
    </div>
  );
}
