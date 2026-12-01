import { useCallback, useMemo } from "react";
import { toSidebarCategory } from "../../../../components/Sidebar/utils";
import { useCategoryPreferences } from "../../../../hooks/useCategoryPreferences";
import type { CustomLibraryCategory } from "../../../../types/customLibrary";
import { getCustomCategoryKey, resolveCategoryLayout } from "../../../../utils/categoryLayout";
import { CATEGORIES } from "../../consts";

export function useCategoryNavigation(customCategories: CustomLibraryCategory[]) {
  const { preferences } = useCategoryPreferences();
  const layout = useMemo(() => resolveCategoryLayout(preferences, customCategories), [customCategories, preferences]);
  const mainCategories = useMemo(() => layout.filter((entry) => entry.placement === "main"), [layout]);
  const hiddenKeys = useMemo(
    () => new Set(layout.filter((entry) => entry.placement === "hidden").map((entry) => entry.key)),
    [layout],
  );
  const isHidden = useCallback((key: string) => hiddenKeys.has(key), [hiddenKeys]);
  const visibleMediaCategories = useMemo(() => CATEGORIES.filter((category) => !hiddenKeys.has(category.id)), [hiddenKeys]);
  const visibleCustomCategories = useMemo(
    () => customCategories.filter((category) => !hiddenKeys.has(getCustomCategoryKey(category.id))),
    [customCategories, hiddenKeys],
  );
  const mainMediaCategories = useMemo(
    () => mainCategories.flatMap((entry) => entry.kind === "media" ? [entry.definition] : []),
    [mainCategories],
  );
  const mainCustomCategories = useMemo(
    () => mainCategories.flatMap((entry) => entry.kind === "custom" ? [entry.category] : []),
    [mainCategories],
  );
  const mainSidebarCategories = useMemo(() => mainCategories.map(toSidebarCategory), [mainCategories]);
  const secondarySidebarCategories = useMemo(
    () => layout.filter((entry) => entry.placement === "secondary").map(toSidebarCategory),
    [layout],
  );

  return {
    isHidden,
    mainCategories,
    mainCustomCategories,
    mainMediaCategories,
    mainSidebarCategories,
    secondarySidebarCategories,
    visibleCustomCategories,
    visibleMediaCategories,
  };
}

export type CategoryNavigation = ReturnType<typeof useCategoryNavigation>;
