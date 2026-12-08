import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "../../lib/supabase";
import { fetchCategoryPreferences, normalizeCategoryPreferences, saveCategoryPreferences } from "../../services/userPreferencesService";
import { DEFAULT_CATEGORY_PREFERENCES } from "../../services/userPreferencesService/consts";
import type { CategoryPreferences } from "../../services/userPreferencesService/types";
import { t } from "../../i18n/index.ts";

type PreferencesStatus = "idle" | "loading" | "ready" | "error";

type PreferencesState = {
  preferences: CategoryPreferences;
  status: PreferencesStatus;
  userId: string | null;
};

const STORAGE_KEY_PREFIX = "horizon:category-preferences:";

let state: PreferencesState = { preferences: DEFAULT_CATEGORY_PREFERENCES, status: "idle", userId: null };
const listeners = new Set<() => void>();

function setState(nextState: PreferencesState) {
  state = nextState;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

function readCachedPreferences(userId: string) {
  try {
    const cached = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${userId}`);
    return cached ? normalizeCategoryPreferences(JSON.parse(cached)) : DEFAULT_CATEGORY_PREFERENCES;
  } catch {
    return DEFAULT_CATEGORY_PREFERENCES;
  }
}

function writeCachedPreferences(userId: string, preferences: CategoryPreferences) {
  try {
    window.localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId}`, JSON.stringify(preferences));
  } catch {
    return;
  }
}

async function ensureLoaded(userId: string) {
  if (state.userId === userId && (state.status === "loading" || state.status === "ready")) return;

  setState({
    preferences: state.userId === userId ? state.preferences : readCachedPreferences(userId),
    status: "loading",
    userId,
  });

  try {
    const preferences = await fetchCategoryPreferences(userId);
    if (state.userId !== userId) return;

    writeCachedPreferences(userId, preferences);
    setState({ preferences, status: "ready", userId });
  } catch (error) {
    console.warn("Não foi possível carregar as preferências de categorias.", error);
    if (state.userId === userId) setState({ ...state, status: "error" });
  }
}

async function updatePreferences(preferences: CategoryPreferences) {
  const { userId } = state;
  if (!userId) throw new Error(t("app.usuarioNaoAutenticado"));

  const previousPreferences = state.preferences;
  const nextPreferences = normalizeCategoryPreferences(preferences);

  setState({ ...state, preferences: nextPreferences });
  writeCachedPreferences(userId, nextPreferences);

  try {
    await saveCategoryPreferences(userId, nextPreferences);
  } catch (error) {
    if (state.userId === userId) {
      setState({ ...state, preferences: previousPreferences });
      writeCachedPreferences(userId, previousPreferences);
    }
    throw error;
  }
}

export function useCategoryPreferences() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    let isActive = true;

    void supabase.auth.getSession().then(({ data }) => {
      const userId = data.session?.user.id;
      if (isActive && userId) void ensureLoaded(userId);
    });

    return () => {
      isActive = false;
    };
  }, []);

  return {
    preferences: snapshot.preferences,
    setPreferences: updatePreferences,
    status: snapshot.status,
  };
}
