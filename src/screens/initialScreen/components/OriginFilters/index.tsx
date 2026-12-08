import type { OriginFilter } from "../../types";
import type { OriginFiltersProps } from "../types";
import { t } from "../../../../i18n/index.ts";

const originOptions: Array<{ label: string; value: OriginFilter }> = [
  { label: t("library.todas"), value: "all" },
  { label: t("library.recomendadas"), value: "recommended" },
];

export function OriginFilters({ onChange, originFilter }: OriginFiltersProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-neutral-500">
        {t("library.origem")}
      </span>
      <div className="flex flex-wrap gap-2">
        {originOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-lg border px-3 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors ${
              originFilter === option.value
                ? "border-noir-gold/50 bg-noir-gold/15 text-noir-gold"
                : "border-white/10 bg-white/[0.03] text-neutral-500 hover:text-white"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
