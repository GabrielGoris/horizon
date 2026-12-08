import type { CategoryPlacement } from '../../../../../utils/categoryLayout';
import { t } from '../../../../../i18n/index.ts';

export const PLACEMENT_OPTIONS: Array<{ value: CategoryPlacement; label: string }> = [
  { value: 'main', label: t("settings.principal") },
  { value: 'secondary', label: t("settings.secundaria") },
  { value: 'hidden', label: t("settings.oculta") },
];

export const PLACEMENT_DESCRIPTIONS: Record<CategoryPlacement, string> = {
  main: t("settings.naEstanteENoTopo"),
  secondary: t("settings.emMinhasCategoriasNoMenu"),
  hidden: t("settings.foraDoMenuEDa"),
};
