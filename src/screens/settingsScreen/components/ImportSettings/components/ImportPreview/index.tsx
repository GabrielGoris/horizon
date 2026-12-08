import { Image } from "lucide-react";
import { useMemo, useState } from "react";
import { getMediaStatusLabel } from "../../../../../../consts/mediaStatus";
import type { ImportPlan, ImportUpdate } from "../../../../../../services/importService";
import { formatReleaseDate } from "../../../../../../services/releaseInfoService/utils";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../../../../../utils/mediaImages";
import { CATEGORIES } from "../../../../../initialScreen/consts";

type ImportPreviewProps = {
  onCancel: () => void;
  onConfirm: (plan: ImportPlan) => void;
  plan: ImportPlan;
  sourceLabel: string;
  unmatched: number;
};

const PREVIEW_LIMIT = 30;

const QUEUE_LIST_NAMES: Record<string, string> = {
  AniList: "Planning",
  Goodreads: "Want to Read",
  Letterboxd: "Watchlist",
  MyAnimeList: "Plan to Watch / Plan to Read",
};

function describeUpdate(update: ImportUpdate) {
  const changes: string[] = [];
  if (update.status) changes.push(`status vira “${getMediaStatusLabel(update.status, update.entry.type)}”`);
  if (update.rating) changes.push(`nota ${update.rating.toLocaleString("pt-BR")}★`);
  if (update.completedAt) changes.push(`concluído em ${formatReleaseDate(update.completedAt)}`);
  return changes.join(" · ");
}

export function ImportPreview({ onCancel, onConfirm, plan, sourceLabel, unmatched }: ImportPreviewProps) {
  const queued = plan.creates.filter((entry) => entry.status === "queue").length;
  const [includeQueue, setIncludeQueue] = useState(true);
  const finalPlan = useMemo<ImportPlan>(() => (includeQueue ? plan : { ...plan, creates: plan.creates.filter((entry) => entry.status !== "queue") }), [includeQueue, plan]);
  const total = finalPlan.creates.length + finalPlan.updates.length;
  const byType = CATEGORIES.map((category) => ({ category, count: finalPlan.creates.filter((entry) => entry.type === category.id).length })).filter((entry) => entry.count > 0);

  return (
    <section className="flex flex-col gap-6 rounded-xl border border-noir-gold/25 bg-[#1a1a1e] p-6">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-noir-gold">Prévia · {sourceLabel}</p>
        <h2 className="mt-2 text-xl font-bold text-white">Confira antes de importar</h2>
        <p className="mt-1 text-sm text-neutral-400">Obras que você já tem não são sobrescritas: só completamos nota, data e status mais avançado.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Novas", value: finalPlan.creates.length },
          { label: "Vão ser completadas", value: finalPlan.updates.length },
          { label: "Já estão iguais", value: plan.unchanged.length },
          { label: "Sem capa encontrada", value: unmatched },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="font-serif text-3xl font-extrabold text-white">{stat.value.toLocaleString("pt-BR")}</p>
            <p className="mt-1 text-xs text-neutral-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {byType.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {byType.map(({ category, count }) => (
            <span key={category.id} className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-neutral-200">
              <span className="text-noir-gold">{category.icon}</span>{count} {category.plural.toLowerCase()}
            </span>
          ))}
        </div>
      )}

      {finalPlan.updates.length > 0 && (
        <details className="rounded-lg border border-white/10 bg-black/20 p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-neutral-200">O que muda nas {finalPlan.updates.length.toLocaleString("pt-BR")} obras que você já tem</summary>
          <ul className="mt-3 flex max-h-64 flex-col gap-2 overflow-y-auto">
            {finalPlan.updates.map((update) => (
              <li key={update.itemId} className="flex flex-col">
                <span className="text-neutral-200">{update.entry.title}</span>
                <span className="text-xs text-neutral-500">{describeUpdate(update)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {queued > 0 && (
        <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
          <input type="checkbox" checked={includeQueue} onChange={(event) => setIncludeQueue(event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-noir-gold" />
          <span>
            <span className="block text-sm font-semibold text-neutral-200">
              Trazer também {queued === 1 ? "a obra" : `as ${queued.toLocaleString("pt-BR")} obras`} que você ainda quer ver ou ler
            </span>
            <span className="mt-1 block text-xs leading-5 text-neutral-500">
              {queued === 1 ? "É a" : "São as"} da sua lista “{QUEUE_LIST_NAMES[sourceLabel] ?? "para depois"}” no {sourceLabel}. {queued === 1 ? "Ela entra" : "Elas entram"} com o status “Na fila”. Desmarque para importar só o que você já assistiu, leu ou está acompanhando.
            </span>
          </span>
        </label>
      )}

      {finalPlan.creates.length > 0 && (
        <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {finalPlan.creates.slice(0, PREVIEW_LIMIT).map((entry) => (
            <li key={entry.key} className="flex min-w-0 flex-col gap-1.5">
              <span className="block aspect-[2/3] overflow-hidden bg-white/[0.04]">
                {entry.cover
                  ? <img src={resizeTmdbImage(entry.cover, "w185")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover" />
                  : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={16} /></span>}
              </span>
              <span className="line-clamp-2 text-xs font-semibold text-white">{entry.title}</span>
              <span className="text-[10px] text-neutral-500">{getMediaStatusLabel(entry.status, entry.type)}</span>
            </li>
          ))}
        </ul>
      )}
      {finalPlan.creates.length > PREVIEW_LIMIT && <p className="-mt-3 text-xs text-neutral-500">E mais {(finalPlan.creates.length - PREVIEW_LIMIT).toLocaleString("pt-BR")} obras.</p>}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/5 pt-5">
        <button type="button" onClick={onCancel} className="px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 hover:text-white">Cancelar</button>
        <button
          type="button"
          disabled={total === 0}
          onClick={() => onConfirm(finalPlan)}
          className="flex h-11 items-center justify-center rounded-lg bg-noir-gold px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-45"
        >
          {total === 0 ? "Nada para importar" : `Importar ${total.toLocaleString("pt-BR")} obras`}
        </button>
      </div>
    </section>
  );
}
