import { useMemo, useState } from 'react';
import { useCategoryPreferences } from '../../../../hooks/useCategoryPreferences';
import { MAX_MAIN_CATEGORIES } from '../../../../services/userPreferencesService/consts';
import { resolveCategoryLayout, setCategoryPlacement, type CategoryPlacement } from '../../../../utils/categoryLayout';
import { useCustomCategories } from '../../../initialScreen/hooks/useCustomCategories';
import { CategoryPlacementRow } from './components/CategoryPlacementRow';

export function LibrarySettings() {
  const { preferences, setPreferences, status } = useCategoryPreferences();
  const customCategories = useCustomCategories();
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const layout = useMemo(
    () => resolveCategoryLayout(preferences, customCategories.categories),
    [customCategories.categories, preferences],
  );
  const mainCount = layout.filter((entry) => entry.placement === 'main').length;
  const isMainLimitReached = mainCount >= MAX_MAIN_CATEGORIES;
  const isLoading = status === 'idle' || status === 'loading' || customCategories.isLoading;

  const handlePlacementChange = async (key: string, placement: CategoryPlacement) => {
    setSavingKey(key);
    setErrorMessage(null);

    try {
      await setPreferences(setCategoryPlacement(layout, key, placement));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Não foi possível salvar a preferência.');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-white/10 bg-[#1a1a1e]">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/5 px-6 py-5">
        <div>
          <h2 className="text-sm font-bold text-white">Categorias</h2>
          <p className="mt-1 max-w-xl text-sm leading-5 text-neutral-500">
            Escolha até {MAX_MAIN_CATEGORIES} categorias principais. As demais podem ficar como secundárias ou ocultas.
          </p>
        </div>
        <span className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em] ${isMainLimitReached ? 'border-noir-gold/40 bg-noir-gold/10 text-noir-champagne' : 'border-white/10 bg-white/[0.03] text-neutral-400'}`}>
          Principais {mainCount}/{MAX_MAIN_CATEGORIES}
        </span>
      </div>

      {layout.map((entry) => (
        <CategoryPlacementRow
          key={entry.key}
          entry={entry}
          isDisabled={isLoading || savingKey !== null}
          isMainLimitReached={isMainLimitReached}
          isSaving={savingKey === entry.key}
          onChange={(key, placement) => void handlePlacementChange(key, placement)}
        />
      ))}

      {(errorMessage || status === 'error' || customCategories.error) && (
        <p className="border-t border-white/5 px-6 py-4 text-xs text-red-200" aria-live="polite">
          {errorMessage ?? (customCategories.error || 'Não foi possível sincronizar com sua conta. Exibindo a última configuração salva neste dispositivo.')}
        </p>
      )}
    </section>
  );
}
