import type { CustomLibraryCategory } from "../../../../types/customLibrary";
import type { CustomFieldFilters, FieldFilter } from "../../../../utils/customLibrary/filters";
import { getCustomFilterFields } from "./chips";
import { getIntlLocale, t } from "../../../../i18n/index.ts";

const inputClass = "min-w-0 w-full rounded-lg border border-white/10 bg-[#131315] px-3 py-2 text-sm text-white outline-none focus:border-noir-gold";
const months = Array.from({ length: 12 }, (_, index) => { const name = new Date(2026, index, 1).toLocaleDateString(getIntlLocale(), { month: "long" }); return name.charAt(0).toUpperCase() + name.slice(1); });

export function FieldFilters({ category, filters, onChange }: {
  category: CustomLibraryCategory;
  filters: CustomFieldFilters;
  onChange: (filters: CustomFieldFilters) => void;
}) {
  const fields = getCustomFilterFields(category);
  return fields.map((field) => {
    const filter = filters[field.id] ?? {};
    const update = (patch: Partial<FieldFilter>) => onChange({ ...filters, [field.id]: { ...filter, ...patch } });
    return <fieldset key={field.id} className="flex min-w-0 flex-col gap-2 border-t border-white/10 pt-3">
      <legend className="px-1 text-xs font-bold text-neutral-400">{field.label}</legend>
      {field.field_type === "date" && <>
        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs text-neutral-500">{t("custom.mes")}<select aria-label={t("custom.monthOf", { field: field.label })} className={inputClass} value={filter.month ?? ""} onChange={(event) => update({ month: event.target.value, date: "" })}><option value="">{t("custom.todosOsMeses")}</option>{months.map((month, index) => <option key={month} value={String(index + 1).padStart(2, "0")}>{month}</option>)}</select></label>
          <label className="text-xs text-neutral-500">{t("custom.ano")}<input aria-label={t("custom.yearOf", { field: field.label })} className={inputClass} inputMode="numeric" maxLength={4} placeholder={t("custom.ex2026")} value={filter.year ?? ""} onChange={(event) => update({ year: event.target.value.replace(/\D/g, ""), date: "" })} /></label>
        </div>
        <label className="text-xs text-neutral-500">{t("custom.dataEspecifica")}<input aria-label={t("custom.specificDateOf", { field: field.label })} type="date" className={inputClass} value={filter.date ?? ""} onChange={(event) => update({ date: event.target.value, month: "", year: "" })} /></label>
      </>}
      {(field.field_type === "number" || field.field_type === "currency") && <div className="grid grid-cols-2 gap-2">{(["min", "max"] as const).map((bound) => <label key={bound} className="text-xs text-neutral-500">{bound === "min" ? t("custom.minimo") : t("custom.maximo")}{field.field_type === "currency" ? " (R$)" : ""}<input aria-label={`${bound === "min" ? t("custom.minimo") : t("custom.maximo")}: ${field.label}`} type="number" step="any" className={inputClass} value={filter[bound] ?? ""} onChange={(event) => update({ [bound]: event.target.value })} /></label>)}</div>}
      {field.field_type === "boolean" && <select aria-label={field.label} className={inputClass} value={filter.boolean ?? ""} onChange={(event) => update({ boolean: event.target.value })}><option value="">{t("custom.todos")}</option><option value="true">{t("custom.sim")}</option><option value="false">{t("custom.nao")}</option></select>}
      {field.field_type === "multiselect" && <><p className="text-xs text-neutral-500">{t("custom.correspondeAQualquerUmaDas")}</p><div className="flex flex-wrap gap-3">{field.options.map((option) => <label key={option} className="flex items-center gap-2 text-sm text-neutral-300"><input type="checkbox" className="accent-noir-gold" checked={filter.options?.includes(option) ?? false} onChange={(event) => update({ options: event.target.checked ? [...(filter.options ?? []), option] : filter.options?.filter((value) => value !== option) })} />{option}</label>)}</div></>}
    </fieldset>;
  });
}
