import { t } from "../../i18n/index.ts"
export const CUSTOM_CATEGORY_ICONS = [
  { value: "folder", label: t("custom.acervo") },
  { value: "shopping-bag", label: t("custom.compras") },
  { value: "exhibition", label: t("custom.exposicoes") },
  { value: "dices", label: t("custom.jogos") },
  { value: "heart", label: t("custom.lembrancas") },
  { value: "map-pin", label: t("custom.lugares") },
  { value: "media", label: t("custom.midias") },
  { value: "list", label: t("custom.outros") },
  { value: "utensils", label: t("custom.restaurantes") },
  { value: "shows", label: "Shows" },
  { value: "theater", label: t("custom.teatro") },
] as const;
