import type { ProfileFieldProps } from '../../../types';

export function ProfileField({ children, error, hint, label }: ProfileFieldProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-500">{label}</span>
      {children}
      {error ? <span className="text-xs text-red-300">{error}</span> : hint && <span className="text-xs text-neutral-600">{hint}</span>}
    </label>
  );
}
