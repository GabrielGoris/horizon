import { Plus } from "lucide-react";
import { CustomPrioritySection } from "./components/CustomPrioritySection";
import { GlobalSearchResults } from "./components/GlobalSearchResults";
import { MediaPrioritySection } from "./components/MediaPrioritySection";
import type { OverviewSectionProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function OverviewSection({ customCategories, customPriorityEntries, customSearchResults, isSearching, mainCategories, priorityItemsByCategory, onAddClick, onManageCustomWishlist, onManageWishlist, onPrioritizeCustomEntry, onPrioritizeMedia, onQuickActions, onSelectCustomEntry, onSelectMedia, searchCategories, searchQuery, searchResults }: OverviewSectionProps) {
  const hasPriorityItems = mainCategories.some((layoutCategory) => layoutCategory.kind === "media"
    ? (priorityItemsByCategory.get(layoutCategory.definition.id)?.length ?? 0) > 0
    : (customPriorityEntries.get(layoutCategory.category.id)?.length ?? 0) > 0);
  const normalizedSearchQuery = searchQuery.trim();

  return (
    <div className="flex flex-col gap-12">
      <div className="border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="font-serif text-3xl font-extrabold text-white">{t("library.suaEstante")}</h2>
          <button type="button" onClick={onAddClick} aria-label={t("library.adicionarObra")} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/[0.04] text-noir-gold transition hover:bg-noir-gold/15 hover:text-noir-champagne md:hidden"><Plus size={17} /></button>
        </div>
        <p className="mt-1 text-sm text-neutral-500">{t("library.oQueEstaNoSeu")}</p>
      </div>

      {normalizedSearchQuery ? (
        <GlobalSearchResults
          customCategories={customCategories}
          customSearchResults={customSearchResults}
          isSearching={isSearching}
          onPrioritizeCustomEntry={onPrioritizeCustomEntry}
          onPrioritizeMedia={onPrioritizeMedia}
          onQuickActions={onQuickActions}
          onSelectCustomEntry={onSelectCustomEntry}
          onSelectMedia={onSelectMedia}
          query={normalizedSearchQuery}
          searchCategories={searchCategories}
          searchResults={searchResults}
        />
      ) : (
        <>
          {!hasPriorityItems && (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
              <p>{t("library.nenhumaObraNaListaDe")}</p>
            </div>
          )}

          {mainCategories.map((layoutCategory) => layoutCategory.kind === "custom" ? (
            <CustomPrioritySection
              key={layoutCategory.key}
              category={layoutCategory.category}
              entries={customPriorityEntries.get(layoutCategory.category.id) ?? []}
              onManageCustomWishlist={onManageCustomWishlist}
              onPrioritizeCustomEntry={onPrioritizeCustomEntry}
              onSelectCustomEntry={onSelectCustomEntry}
            />
          ) : (
            <MediaPrioritySection
              key={layoutCategory.key}
              category={layoutCategory.definition}
              items={priorityItemsByCategory.get(layoutCategory.definition.id) ?? []}
              onManageWishlist={onManageWishlist}
              onPrioritizeMedia={onPrioritizeMedia}
              onQuickActions={onQuickActions}
              onSelectMedia={onSelectMedia}
            />
          ))}
        </>
      )}
    </div>
  );
}
