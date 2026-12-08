import type { UsernameStatusProps } from '../../../types';
import { t } from '../../../../../../i18n/index.ts';

const STATUS_COPY = {
  available: { className: 'text-emerald-300', label: t("social.disponivel") },
  checking: { className: 'text-neutral-500', label: t("social.verificando") },
  current: { className: 'text-neutral-600', label: t("social.seuNomeDeUsuarioAtual") },
  invalid: { className: 'text-neutral-600', label: t("social.letrasMinusculasNumerosPontoOu") },
  taken: { className: 'text-red-300', label: t("social.esseJaEstaEmUso") },
};

export function UsernameStatus({ availability }: UsernameStatusProps) {
  const status = STATUS_COPY[availability];

  return <span className={status.className}>{status.label}</span>;
}
