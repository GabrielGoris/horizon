import type { CategoryPlacement } from '../../../../../utils/categoryLayout';

export const PLACEMENT_OPTIONS: Array<{ value: CategoryPlacement; label: string }> = [
  { value: 'main', label: 'Principal' },
  { value: 'secondary', label: 'Secundária' },
  { value: 'hidden', label: 'Oculta' },
];

export const PLACEMENT_DESCRIPTIONS: Record<CategoryPlacement, string> = {
  main: 'Na Estante e no topo do menu.',
  secondary: 'Em "Minhas categorias" no menu.',
  hidden: 'Fora do menu e da Estante. Os itens continuam salvos.',
};
