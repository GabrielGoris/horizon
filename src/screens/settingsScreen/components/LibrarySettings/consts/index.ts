import type { CategoryPlacement } from '../../../../../utils/categoryLayout';

export const PLACEMENT_OPTIONS: Array<{ value: CategoryPlacement; label: string }> = [
  { value: 'main', label: 'Principal' },
  { value: 'secondary', label: 'Secundária' },
  { value: 'hidden', label: 'Oculta' },
];

export const PLACEMENT_DESCRIPTIONS: Record<CategoryPlacement, string> = {
  main: 'Na Visão Geral, no topo do menu e na barra inferior do celular.',
  secondary: 'Em "Minhas categorias" no menu.',
  hidden: 'Fora do menu e da Visão Geral. Os itens continuam salvos.',
};
