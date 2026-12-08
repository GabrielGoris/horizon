import { Check, Image, Loader2, Plus } from "lucide-react";
import { useCatalogSearch } from "../../hooks/useCatalogSearch";
import { getQuickAddKey } from "../../hooks/useQuickAdd/utils";
import { CATEGORIES } from "../../screens/initialScreen/consts";
import { formatReleaseDate, getTodayKey } from "../../services/releaseInfoService/utils";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../utils/mediaImages";
import type { CatalogResultRowProps, CatalogSearchResultsProps } from "./types";
import { t } from "../../i18n/index.ts";

function getDetails({ kind, result }: CatalogResultRowProps["target"]) {
  if (kind === "movie") {
    const date = result.releaseDate?.slice(0, 10) ?? "";
    const when = date ? formatReleaseDate(date) : result.releaseYear;
    return [result.mediaType === "tv" ? t("addMedia.serie2") : t("mediaType.movie"), when, date > getTodayKey() ? t("addMedia.emBreve") : ""].filter(Boolean).join(" · ");
  }
  if (kind === "game") return [result.releaseYear, result.platform].filter(Boolean).join(" · ");

  return [result.author, result.releaseYear].filter(Boolean).join(" · ");
}

function CatalogResultRow({ onOpen, onQuickAdd, state, target }: CatalogResultRowProps) {
  const isDone = state === "added" || state === "exists";

  return (
    <div className="flex items-center gap-1 rounded-lg transition-colors hover:bg-white/[0.04]">
      <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left">
        <span className="block h-14 w-10 shrink-0 overflow-hidden rounded bg-white/5">
          {target.result.cover
            ? <img src={resizeTmdbImage(target.result.cover, "w185")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover" />
            : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={14} /></span>}
        </span>
        <span className="min-w-0">
          <strong className="block truncate text-sm text-white">{target.result.title}</strong>
          <span className="mt-1 block truncate font-mono text-[10px] uppercase tracking-wider text-neutral-500">{getDetails(target) || t("addMedia.semDetalhes")}</span>
        </span>
      </button>
      <button
        type="button"
        aria-label={isDone ? t("addMedia.jaEstaNaSuaBiblioteca") : t("addMedia.addToQueue", { title: target.result.title })}
        disabled={state !== "idle"}
        onClick={onQuickAdd}
        className={`mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition ${isDone ? "border-noir-gold/40 bg-noir-gold/15 text-noir-gold" : "border-white/10 text-neutral-400 hover:border-noir-gold/60 hover:text-noir-gold disabled:opacity-60"}`}
      >
        {state === "adding" ? <Loader2 size={15} className="animate-spin" /> : isDone ? <Check size={15} /> : <Plus size={15} />}
      </button>
    </div>
  );
}

export function CatalogSearchResults({ getQuickAddState, onOpen, onQuickAdd, query, types }: CatalogSearchResultsProps) {
  const search = useCatalogSearch(query, types);

  if (search.status === "idle") return <p className="py-8 text-center text-sm text-neutral-500">{t("addMedia.digitePeloMenos2Letras")}</p>;
  if (search.status === "loading") return <p className="py-8 text-center font-mono text-[10px] uppercase tracking-widest text-neutral-500">{t("addMedia.buscandoNosCatalogos")}</p>;
  if (search.status === "error" || !search.groups) return <p className="py-8 text-center text-sm text-neutral-500">{t("addMedia.naoFoiPossivelBuscarAgora")}</p>;

  const groups = CATEGORIES.filter((category) => types.includes(category.id) && search.groups?.[category.id].length);

  if (groups.length === 0) return <p className="py-8 text-center text-sm text-neutral-500">{t("addMedia.nothingFoundFor", { query: query.trim() })}</p>;

  return (
    <div className="flex flex-col gap-6">
      {groups.map((category) => (
        <section key={category.id} className="flex flex-col gap-1">
          <h3 className="mb-1 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-500">{category.icon}{category.plural}</h3>
          {search.groups?.[category.id].map((target) => (
            <CatalogResultRow
              key={getQuickAddKey(target)}
              target={target}
              state={getQuickAddState(target)}
              onOpen={() => onOpen(target, category.id)}
              onQuickAdd={() => onQuickAdd(target, category.id)}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
