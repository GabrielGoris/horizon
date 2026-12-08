import type { SortOption } from "../types";
import { t } from "../../../../i18n/index.ts";

export function getSortOptions(activeTab: string): SortOption[] {
  const defaultOptions: SortOption[] = [
    { value: "title_asc", label: t("library.tituloAZ") },
    { value: "title_desc", label: t("library.tituloZA") },
    { value: "rating_desc", label: t("library.melhorAvaliados") },
    { value: "rating_asc", label: t("library.piorAvaliados") },
  ];

  if (activeTab === "games") {
    return [
      ...defaultOptions,
      { value: "campaign_asc", label: t("library.campanhaMenor") },
      { value: "campaign_desc", label: t("library.campanhaMaior") },
    ];
  }

  if (activeTab === "movies" || activeTab === "animes") {
    return [
      ...defaultOptions,
      { value: "runtime_asc", label: t("library.menorDuracao") },
      { value: "runtime_desc", label: t("library.maiorDuracao") },
    ];
  }

  if (activeTab === "books") {
    return [
      ...defaultOptions,
      { value: "pages_asc", label: t("library.menosPaginas") },
      { value: "pages_desc", label: t("library.maisPaginas") },
    ];
  }

  return defaultOptions;
}

