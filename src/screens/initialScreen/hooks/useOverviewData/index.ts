import { useEffect, useMemo, useState } from "react";
import { searchCustomEntries } from "../../../../services/customLibraryService";
import { getWishlistItems, WISHLIST_LIMIT } from "../../../../services/wishlistService";
import type { CustomEntry } from "../../../../types/customLibrary";
import { useCustomPriorityEntries } from "../useCustomPriorityEntries";
import type { UseOverviewDataParams } from "../types";

export function useOverviewData({ activeTab, items, navigation, searchQuery }: UseOverviewDataParams) {
  const { isHidden, mainCustomCategories, mainMediaCategories, visibleCustomCategories } = navigation;
  const [customGlobalSearch, setCustomGlobalSearch] = useState<{ entries: CustomEntry[]; query: string }>({ entries: [], query: "" });
  const isOverview = activeTab === "overview";
  const customPriorityEntries = useCustomPriorityEntries({ categories: mainCustomCategories, isEnabled: isOverview });
  const normalizedQuery = searchQuery.trim();

  useEffect(() => {
    if (!isOverview || !normalizedQuery) return;

    let isCurrent = true;

    void Promise.all(
      visibleCustomCategories.map((category) => searchCustomEntries(normalizedQuery, category.id)),
    )
      .then((categoryEntries) => {
        if (isCurrent) setCustomGlobalSearch({ entries: categoryEntries.flat(), query: normalizedQuery });
      })
      .catch((error) => console.warn("Não foi possível pesquisar nas bibliotecas personalizadas.", error));

    return () => {
      isCurrent = false;
    };
  }, [isOverview, normalizedQuery, visibleCustomCategories]);

  const priorityItemsByCategory = useMemo(() => new Map(
    mainMediaCategories.map((category) => [
      category.id,
      getWishlistItems(items, category.id).slice(0, WISHLIST_LIMIT),
    ]),
  ), [items, mainMediaCategories]);
  const searchResults = useMemo(() => items.filter((item) => !isHidden(item.type)), [isHidden, items]);

  return {
    customPriorityEntries: customPriorityEntries.entries,
    customSearchResults: customGlobalSearch.query === normalizedQuery ? customGlobalSearch.entries : [],
    priorityItemsByCategory,
    refreshCustomPriorityEntries: customPriorityEntries.refresh,
    searchResults,
  };
}
