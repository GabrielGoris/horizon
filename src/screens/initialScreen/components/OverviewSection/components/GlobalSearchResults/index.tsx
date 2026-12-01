import { Link } from "react-router-dom";
import { CustomCategoryIcon } from "../../../../../../components/CustomCategoryIcon";
import { MediaCard } from "../../../../../../components/MediaCard";
import { CustomEntryCard } from "../CustomEntryCard";
import type { GlobalSearchResultsProps } from "../types";

export function GlobalSearchResults({ customCategories, customSearchResults, isSearching, onPrioritizeCustomEntry, onPrioritizeMedia, onQuickActions, onSelectCustomEntry, onSelectMedia, query, searchCategories, searchResults }: GlobalSearchResultsProps) {
  return (
    <section className="flex flex-col gap-10">
      <div>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-noir-gold">Pesquisa global</span>
        <h3 className="mt-2 font-serif text-2xl font-bold text-white">Resultados para “{query}”</h3>
      </div>

      {isSearching ? (
        <p className="py-12 text-center text-sm text-neutral-500">Buscando em todas as bibliotecas…</p>
      ) : searchResults.length === 0 && customSearchResults.length === 0 ? (
        <p className="py-12 text-center text-sm text-neutral-500">Nenhuma obra encontrada no seu acervo.</p>
      ) : <>
      {searchCategories.map((category) => {
        const categoryResults = searchResults.filter((item) => item.type === category.id);

        if (!categoryResults.length) return null;

        return (
          <section key={category.id}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h4 className="font-serif text-xl font-bold text-[#ebdcb9]">{category.plural}</h4>
              <Link to={`/${category.id}`} className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 transition-colors hover:text-noir-gold">
                Abrir biblioteca
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
              {categoryResults.map((item) => (
                <MediaCard key={item.id} item={item} onClick={onSelectMedia} onPrioritize={onPrioritizeMedia} onQuickActions={onQuickActions} />
              ))}
            </div>
          </section>
        );
      })}
      {customCategories.map((category) => {
        const categoryResults = customSearchResults.filter((entry) => entry.category_id === category.id);

        if (!categoryResults.length) return null;

        return (
          <section key={category.id}>
            <div className="mb-5 flex items-center justify-between gap-4">
              <h4 className="flex items-center gap-2 font-serif text-xl font-bold" style={{ color: category.accent_color }}>
                <CustomCategoryIcon name={category.icon} size={18} />
                {category.name_plural}
              </h4>
              <Link to={`/c/${category.slug}`} className="font-mono text-[10px] uppercase tracking-widest text-neutral-500 transition-colors hover:text-noir-gold">
                Abrir biblioteca
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-6 md:grid-cols-4 lg:grid-cols-5">
              {categoryResults.map((entry) => (
                <CustomEntryCard key={entry.id} category={category} entry={entry} onPrioritize={onPrioritizeCustomEntry} onSelect={onSelectCustomEntry} />
              ))}
            </div>
          </section>
        );
      })}
      </>}
    </section>
  );
}
