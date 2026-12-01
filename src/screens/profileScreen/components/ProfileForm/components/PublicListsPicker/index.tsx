import { CustomCategoryIcon } from '../../../../../../components/CustomCategoryIcon';
import { HorizonCheckbox } from '../../../../../../components/HorizonCheckbox';
import type { PublicListsPickerProps } from '../../../types';

export function PublicListsPicker({ categories, isLoading, isSelected, onToggle }: PublicListsPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">Listas no perfil</legend>
      <p className="mt-2 text-xs text-neutral-500">As listas marcadas aparecem no seu perfil para quem pode ver sua biblioteca.</p>

      {isLoading ? (
        <p className="text-xs text-neutral-600">Carregando listas...</p>
      ) : categories.length === 0 ? (
        <p className="text-xs text-neutral-600">Você ainda não criou nenhuma lista. Crie em "Minhas categorias" no menu.</p>
      ) : (
        <div className="mt-1 grid gap-2 sm:grid-cols-2">
          {categories.map((category) => {
            const isChecked = isSelected(category);

            return (
              <label key={category.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 transition ${isChecked ? 'border-noir-gold/40 bg-noir-gold/[0.08]' : 'border-white/10 bg-[#101012] hover:border-white/20 hover:bg-white/[0.02]'}`}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: `${category.accent_color}1f`, color: category.accent_color }}>
                  <CustomCategoryIcon name={category.icon} size={15} />
                </span>
                <span className={`min-w-0 flex-1 truncate text-sm font-semibold ${isChecked ? 'text-white' : 'text-neutral-400'}`}>{category.name_plural}</span>
                <HorizonCheckbox checked={isChecked} onChange={() => onToggle(category)} aria-label={`Mostrar ${category.name_plural} no perfil`} />
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
