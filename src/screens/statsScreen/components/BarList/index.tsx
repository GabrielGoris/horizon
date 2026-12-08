import { getIntlLocale } from "../../../../i18n/index.ts";
import type { BarListProps } from "../../types";

export function BarList({ emptyMessage, items, title }: BarListProps) {
  const max = Math.max(1, ...items.map((item) => item.value));

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5">
      <h2 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">{title}</h2>
      {items.length === 0 ? (
        <p className="text-sm text-neutral-500">{emptyMessage}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.label} className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3 text-sm">
              <span className="truncate text-neutral-300">{item.label}</span>
              <span className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <span className="block h-full rounded-full bg-noir-gold" style={{ width: `${(item.value / max) * 100}%` }} />
              </span>
              <span className="font-mono text-xs text-neutral-400">{item.value.toLocaleString(getIntlLocale())}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
