import { t } from "../../i18n/index.ts"
export type AppTheme = "noir" | "carmesim" | "esmeralda" | "safira" | "ametista";

export const APP_THEMES: Array<{ color: string; id: AppTheme; label: string }> = [
  { color: "#d4af37", id: "noir", label: "Noir" },
  { color: "#d65c54", id: "carmesim", label: t("app.carmesim") },
  { color: "#50ba8c", id: "esmeralda", label: t("app.esmeralda") },
  { color: "#629ce8", id: "safira", label: t("app.safira") },
  { color: "#b178d6", id: "ametista", label: t("app.ametista") },
];

const STORAGE_KEY = "horizon:theme";

export function getStoredTheme(): AppTheme {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return APP_THEMES.some((theme) => theme.id === value) ? value as AppTheme : "noir";
  } catch {
    return "noir";
  }
}

export function applyTheme(theme: AppTheme) {
  if (theme === "noir") document.documentElement.removeAttribute("data-theme");
  else document.documentElement.setAttribute("data-theme", theme);
}

export function saveTheme(theme: AppTheme) {
  applyTheme(theme);

  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    return;
  }
}
