import type { CategoryDef } from "../../components/Sidebar/types";
import { CATEGORIES } from "../../screens/initialScreen/consts";
import { MAX_MAIN_CATEGORIES } from "../../services/userPreferencesService/consts";
import type { CategoryPreferences } from "../../services/userPreferencesService/types";
import type { CustomLibraryCategory } from "../../types/customLibrary";

export type CategoryPlacement = "main" | "secondary" | "hidden";

export type LayoutCategory =
  | { key: string; kind: "media"; definition: CategoryDef; placement: CategoryPlacement }
  | { key: string; kind: "custom"; category: CustomLibraryCategory; placement: CategoryPlacement };

export function getCustomCategoryKey(categoryId: string) {
  return `custom:${categoryId}`;
}

export function resolveCategoryLayout(preferences: CategoryPreferences, customCategories: CustomLibraryCategory[]): LayoutCategory[] {
  const hiddenKeys = new Set(preferences.hidden);
  const mainSource = preferences.main ?? CATEGORIES.map((category) => category.id);
  const entries = [
    ...CATEGORIES.map((definition) => ({ key: definition.id as string, kind: "media" as const, definition })),
    ...customCategories.map((category) => ({ key: getCustomCategoryKey(category.id), kind: "custom" as const, category })),
  ];
  const existingKeys = new Set(entries.map((entry) => entry.key));
  const mainKeys = new Set(
    mainSource
      .filter((key) => existingKeys.has(key) && !hiddenKeys.has(key))
      .slice(0, MAX_MAIN_CATEGORIES),
  );

  return entries.map((entry) => ({
    ...entry,
    placement: mainKeys.has(entry.key) ? "main" : hiddenKeys.has(entry.key) ? "hidden" : "secondary",
  }));
}

export function setCategoryPlacement(layout: LayoutCategory[], key: string, placement: CategoryPlacement): CategoryPreferences {
  const main = layout.filter((entry) => entry.placement === "main" && entry.key !== key).map((entry) => entry.key);
  const hidden = layout.filter((entry) => entry.placement === "hidden" && entry.key !== key).map((entry) => entry.key);

  if (placement === "main") main.push(key);
  if (placement === "hidden") hidden.push(key);

  return { hidden, main: main.slice(0, MAX_MAIN_CATEGORIES) };
}
