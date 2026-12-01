import type { UsernameStatusProps } from '../../../types';

const STATUS_COPY = {
  available: { className: 'text-emerald-300', label: 'Disponível' },
  checking: { className: 'text-neutral-500', label: 'Verificando...' },
  current: { className: 'text-neutral-600', label: 'Seu nome de usuário atual' },
  invalid: { className: 'text-neutral-600', label: 'Letras minúsculas, números, ponto ou _ (3 a 20).' },
  taken: { className: 'text-red-300', label: 'Esse @ já está em uso' },
};

export function UsernameStatus({ availability }: UsernameStatusProps) {
  const status = STATUS_COPY[availability];

  return <span className={status.className}>{status.label}</span>;
}
