import { supabase } from "../../lib/supabase";
import { CUSTOM_CATEGORY_KEY_PATTERN, DEFAULT_CATEGORY_PREFERENCES, MAIN_MEDIA_TYPES, MAX_MAIN_CATEGORIES } from "./consts";
import type { CategoryPreferences } from "./types";

function isCategoryKey(value: unknown): value is string {
  return typeof value === "string" && ((MAIN_MEDIA_TYPES as string[]).includes(value) || CUSTOM_CATEGORY_KEY_PATTERN.test(value));
}

function normalizeKeys(value: unknown) {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter(isCategoryKey)));
}

export function normalizeCategoryPreferences(value: unknown): CategoryPreferences {
  if (!value || typeof value !== "object") return DEFAULT_CATEGORY_PREFERENCES;

  const source = value as { hidden?: unknown; main?: unknown };
  const main = source.main === null || source.main === undefined
    ? null
    : normalizeKeys(source.main).slice(0, MAX_MAIN_CATEGORIES);
  const hidden = normalizeKeys(source.hidden).filter((key) => !main?.includes(key));

  return { hidden, main };
}

export async function fetchCategoryPreferences(userId: string) {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("main_categories, hidden_categories")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return DEFAULT_CATEGORY_PREFERENCES;

  return normalizeCategoryPreferences({ hidden: data.hidden_categories, main: data.main_categories });
}

export async function saveCategoryPreferences(userId: string, preferences: CategoryPreferences) {
  const normalized = normalizeCategoryPreferences(preferences);
  const { error } = await supabase
    .from("user_preferences")
    .upsert({
      user_id: userId,
      main_categories: normalized.main,
      hidden_categories: normalized.hidden,
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" });

  if (error) throw error;
}
