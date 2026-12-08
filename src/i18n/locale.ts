export type AppLanguage = "en" | "es" | "pt-BR";

export const APP_LANGUAGES: Array<{ id: AppLanguage; label: string }> = [
  { id: "pt-BR", label: "Português (Brasil)" },
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
];

export const APP_COUNTRIES = ["AR", "BR", "CA", "CL", "CO", "DE", "ES", "FR", "GB", "IT", "JP", "MX", "PE", "PT", "US", "UY"] as const;

type BrowserGlobals = {
  document?: unknown;
  localStorage?: { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void };
  navigator?: { language?: string; languages?: readonly string[] };
};

const browser = globalThis as BrowserGlobals;
const isBrowser = typeof browser.document !== "undefined";

const LANGUAGE_KEY = "horizon:language";
const COUNTRY_KEY = "horizon:country";
const DEFAULT_COUNTRY: Record<AppLanguage, string> = { en: "US", es: "ES", "pt-BR": "BR" };

function readStorage(key: string) {
  try {
    return isBrowser ? browser.localStorage?.getItem(key) ?? null : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    browser.localStorage?.setItem(key, value);
  } catch {
    return;
  }
}

function getDeviceLocales() {
  if (!isBrowser || !browser.navigator) return [];
  return [...(browser.navigator.languages ?? []), browser.navigator.language].filter((value): value is string => Boolean(value));
}

export function toAppLanguage(value: string | null | undefined): AppLanguage | null {
  const code = (value ?? "").toLowerCase();
  if (code.startsWith("pt")) return "pt-BR";
  if (code.startsWith("es")) return "es";
  if (code.startsWith("en")) return "en";
  return null;
}

export function getLanguage(): AppLanguage {
  if (!isBrowser) return "pt-BR";

  const stored = toAppLanguage(readStorage(LANGUAGE_KEY));
  if (stored) return stored;

  for (const locale of getDeviceLocales()) {
    const language = toAppLanguage(locale);
    if (language) return language;
  }

  return "en";
}

export function getCountry() {
  if (!isBrowser) return "BR";

  const stored = readStorage(COUNTRY_KEY);
  if (stored && /^[A-Z]{2}$/.test(stored)) return stored;

  const region = getDeviceLocales().map((locale) => locale.split(/[-_]/)[1]?.toUpperCase()).find((code) => code && /^[A-Z]{2}$/.test(code));
  return region ?? DEFAULT_COUNTRY[getLanguage()];
}

export function saveLanguage(language: AppLanguage) {
  writeStorage(LANGUAGE_KEY, language);
}

export function saveCountry(country: string) {
  writeStorage(COUNTRY_KEY, country.toUpperCase());
}

export function getIntlLocale() {
  const language = getLanguage();
  if (language === "pt-BR") return "pt-BR";
  return `${language}-${getCountry()}`;
}

export function getTmdbLanguage() {
  const language = getLanguage();
  if (language === "pt-BR") return "pt-BR";
  if (language === "es") return ["AR", "CL", "CO", "MX", "PE", "UY"].includes(getCountry()) ? "es-MX" : "es-ES";
  return "en-US";
}

export function getCountryName(country: string, language: AppLanguage = getLanguage()) {
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(country) ?? country;
  } catch {
    return country;
  }
}
