import type { ToastAction, ToastInput, ToastItem, ToastTone } from "../types";
import { t } from "../../../i18n/index.ts";

export const MAX_VISIBLE_TOASTS = 4;

const DEFAULT_TITLES: Record<ToastTone, string> = {
  success: t("app.tudoCerto"),
  error: t("app.algoDeuErrado"),
  warning: t("app.atencao"),
  info: t("app.informacao"),
};

export function createToastItem(input: ToastInput | string, id: string): ToastItem {
  const normalizedInput = typeof input === "string" ? { message: input } : input;
  const tone = normalizedInput.tone ?? "info";

  return {
    ...(normalizedInput.action ? { action: normalizedInput.action } : {}),
    id,
    message: normalizedInput.message,
    title: normalizedInput.title ?? DEFAULT_TITLES[tone],
    tone,
    durationMs: normalizedInput.durationMs,
  };
}

export function toastReducer(state: ToastItem[], action: ToastAction): ToastItem[] {
  if (action.type === "dismiss") return state.filter((toast) => toast.id !== action.id);
  if (action.type === "clear") return [];

  return [...state.filter((toast) => toast.id !== action.toast.id), action.toast].slice(-MAX_VISIBLE_TOASTS);
}
