import { CustomCategoryIcon } from '../../../../../../components/CustomCategoryIcon';
import { MAX_MAIN_CATEGORIES } from '../../../../../../services/userPreferencesService/consts';
import { PLACEMENT_DESCRIPTIONS, PLACEMENT_OPTIONS } from '../../consts';
import type { CategoryPlacementRowProps } from '../../types';
import { t } from '../../../../../../i18n/index.ts';

export function CategoryPlacementRow({ entry, isDisabled, isMainLimitReached, isSaving, onChange }: CategoryPlacementRowProps) {
  const label = entry.kind === 'media' ? entry.definition.plural : entry.category.name_plural;
  const icon = entry.kind === 'media' ? entry.definition.icon : <CustomCategoryIcon name={entry.category.icon} size={15} />;
  const accentColor = entry.kind === 'custom' && entry.placement !== 'hidden' ? entry.category.accent_color : undefined;
  const isHidden = entry.placement === 'hidden';

  return (
    <div className="flex flex-col gap-3 border-b border-white/5 px-6 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${isHidden ? 'bg-white/[0.03] text-neutral-600' : 'bg-noir-gold/10 text-noir-gold'}`}
          style={accentColor ? { color: accentColor, backgroundColor: `${accentColor}1a` } : undefined}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className={`truncate text-sm font-semibold ${isHidden ? 'text-neutral-500' : 'text-white'}`}>{label}</p>
          <p className="mt-0.5 text-xs text-neutral-500">{PLACEMENT_DESCRIPTIONS[entry.placement]}</p>
        </div>
      </div>

      <div role="radiogroup" aria-label={t("settings.placementOf", { label })} className={`flex shrink-0 rounded-lg border border-white/10 bg-[#131315] p-1 ${isSaving ? 'animate-pulse' : ''}`}>
        {PLACEMENT_OPTIONS.map((option) => {
          const isSelected = entry.placement === option.value;
          const isBlockedByLimit = option.value === 'main' && !isSelected && isMainLimitReached;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              title={isBlockedByLimit ? t("settings.mainCategoryLimit", { max: MAX_MAIN_CATEGORIES }) : undefined}
              disabled={isDisabled || isBlockedByLimit}
              onClick={() => {
                if (!isSelected) onChange(entry.key, option.value);
              }}
              className={`h-8 rounded-md px-3 font-mono text-[9px] font-bold uppercase tracking-[0.12em] transition disabled:cursor-not-allowed ${isSelected ? 'bg-noir-gold/15 text-noir-champagne' : 'text-neutral-500 hover:text-white disabled:opacity-40 disabled:hover:text-neutral-500'}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
