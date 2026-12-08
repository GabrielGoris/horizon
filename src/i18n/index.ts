import i18next from "i18next";
import { getTranslation } from "./texts/index.ts";
import { getLanguage, saveCountry, saveLanguage } from "./locale.ts";
import type { AppLanguage } from "./locale.ts";

export const i18n = i18next.createInstance();

void i18n.init({
  fallbackLng: "pt-BR",
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: getLanguage(),
  resources: {
    en: { translation: getTranslation("en") },
    es: { translation: getTranslation("es") },
    "pt-BR": { translation: getTranslation("pt-BR") },
  },
  returnNull: false,
});

type BrowserDocument = { document?: { documentElement: { lang: string } }; location?: { reload: () => void } };

const browser = globalThis as BrowserDocument;

if (browser.document) browser.document.documentElement.lang = getLanguage();

export const t = i18n.t.bind(i18n);

export function changeLanguage(language: AppLanguage) {
  saveLanguage(language);
  browser.location?.reload();
}

export function changeCountry(country: string) {
  saveCountry(country);
  browser.location?.reload();
}

export * from "./locale.ts";
