import { useMemo, useState } from "react";
import { MediaCard } from "../../../../components/MediaCard";
import { useInfiniteList } from "../../../../hooks/useInfiniteList";
import type { MediaType } from "../../../../types";
import { CATEGORIES } from "../../../initialScreen/consts";
import type { ProfileLibraryProps } from "../types";

export function ProfileLibrary({ isLoading, items }: ProfileLibraryProps) {
  const availableCategories = useMemo(
    () => CATEGORIES.filter((category) => items.some((item) => item.type === category.id)),
    [items],
  );
  const [selectedType, setSelectedType] = useState<MediaType | null>(null);
  const activeType = selectedType && availableCategories.some((category) => category.id === selectedType)
    ? selectedType
    : availableCategories[0]?.id ?? null;
  const filteredItems = useMemo(() => items.filter((item) => item.type === activeType), [activeType, items]);
  const { hasMore, sentinelRef, visibleItems } = useInfiniteList(filteredItems);

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => <div key={index} className="aspect-[2/3] animate-pulse bg-white/[0.04]" />)}
      </div>
    );
  }

  if (availableCategories.length === 0) {
    return <p className="py-16 text-center text-sm text-neutral-500">Nenhuma obra na biblioteca ainda.</p>;
  }

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categorias da biblioteca">
        {availableCategories.map((category) => {
          const count = items.filter((item) => item.type === category.id).length;
          const isActive = category.id === activeType;

          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedType(category.id)}
              className={`flex h-9 items-center gap-2 rounded-lg border px-3 font-mono text-[10px] font-bold uppercase tracking-[0.12em] transition ${isActive ? "border-noir-gold/40 bg-noir-gold/10 text-noir-champagne" : "border-white/10 text-neutral-500 hover:text-white"}`}
            >
              {category.icon}
              {category.plural}
              <span className="text-neutral-600">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
        {visibleItems.map((item) => <MediaCard key={item.id} item={item} />)}
      </div>
      {hasMore && <div ref={sentinelRef} className="h-10" aria-label="Carregando mais itens" />}
    </section>
  );
}
