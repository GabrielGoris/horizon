import { Globe2 } from "lucide-react";
import { HorizonSelect } from "../../../../components/HorizonSelect";
import { APP_COUNTRIES, APP_LANGUAGES, changeCountry, changeLanguage, getCountry, getCountryName, getLanguage, t } from "../../../../i18n/index.ts";
import type { AppLanguage } from "../../../../i18n";

export function RegionSettings() {
  const language = getLanguage();
  const country = getCountry();
  const countries = [...new Set([...APP_COUNTRIES, country])]
    .map((code) => ({ label: getCountryName(code), value: code }))
    .sort((first, second) => first.label.localeCompare(second.label, language));

  return (
    <section className="rounded-xl border border-white/10 bg-[#1a1a1e]">
      <div className="flex items-center gap-3 border-b border-white/5 px-6 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-noir-gold/10 text-noir-gold"><Globe2 size={17} /></span>
        <div>
          <h2 className="text-sm font-bold text-white">{t("settings.region.title")}</h2>
          <p className="mt-0.5 text-xs text-neutral-500">{t("settings.region.reloadNotice")}</p>
        </div>
      </div>

      <div className="grid gap-5 px-6 py-5 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-white">{t("settings.region.languageLabel")}</span>
          <span className="text-xs leading-5 text-neutral-500">{t("settings.region.languageDescription")}</span>
          <HorizonSelect
            ariaLabel={t("settings.region.languageLabel")}
            value={language}
            options={APP_LANGUAGES.map((option) => ({ label: option.label, value: option.id }))}
            onChange={(value) => {
              if (value !== language) changeLanguage(value as AppLanguage);
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-white">{t("settings.region.countryLabel")}</span>
          <span className="text-xs leading-5 text-neutral-500">{t("settings.region.countryDescription")}</span>
          <HorizonSelect
            ariaLabel={t("settings.region.countryLabel")}
            value={country}
            options={countries}
            onChange={(value) => {
              if (value !== country) changeCountry(value);
            }}
          />
        </div>
      </div>
    </section>
  );
}
