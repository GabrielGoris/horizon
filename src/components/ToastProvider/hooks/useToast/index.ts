import { useContext } from "react";
import { ToastContext } from "../../context";
import { t } from "../../../../i18n/index.ts";

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error(t("app.usetoastDeveSerUsadoDentro"));
  return context;
}
