import type { DiscoverRowProps } from "../../types";

export function DiscoverRow({ children, emptyMessage, isEmpty, status, subtitle, title }: DiscoverRowProps) {
  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="font-serif text-xl font-extrabold text-white">{title}</h2>
        <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>
      </div>

      {status === "loading" ? (
        <div className="flex gap-3 overflow-hidden sm:gap-5">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="aspect-[2/3] w-32 shrink-0 animate-pulse bg-white/[0.04] sm:w-40" />)}
        </div>
      ) : status === "error" ? (
        <p className="py-6 text-sm text-neutral-500">Não foi possível carregar agora. Tente de novo mais tarde.</p>
      ) : isEmpty ? (
        <p className="py-6 text-sm text-neutral-500">{emptyMessage}</p>
      ) : (
        <div data-horizontal-scroll className="-mx-1 flex snap-x scroll-px-1 gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden">
          {children}
        </div>
      )}
    </section>
  );
}
