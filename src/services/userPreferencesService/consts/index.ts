import type { MediaType } from "../../../types";
import type { CategoryPreferences } from "../types";

export const MAIN_MEDIA_TYPES: MediaType[] = ["animes", "movies", "games", "books"];
export const MAX_MAIN_CATEGORIES = 4;
export const DEFAULT_CATEGORY_PREFERENCES: CategoryPreferences = { hidden: [], main: null };
export const CUSTOM_CATEGORY_KEY_PATTERN = /^custom:[0-9a-f-]+$/i;
