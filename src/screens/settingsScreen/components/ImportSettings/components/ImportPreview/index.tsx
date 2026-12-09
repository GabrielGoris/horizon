import { Image, PenLine } from "lucide-react";
import { useMemo, useState } from "react";
import { getMediaStatusLabel } from "../../../../../../consts/mediaStatus";
import type { ImportPlan, ImportUpdate } from "../../../../../../services/importService";
import { getIntlLocale, t } from "../../../../../../i18n/index.ts";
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
  Goodreads: t("settings.wantToRead"),
  Letterboxd: "Watchlist",
  MyAnimeList: t("settings.planToWatchPlanTo"),
};

function describeUpdate(update: ImportUpdate) {
  const changes: string[] = [];
  if (update.status) changes.push(t("importer.preview.statusChange", { status: getMediaStatusLabel(update.status, update.entry.type) }));
  if (update.rating) changes.push(t("importer.preview.ratingChange", { rating: update.rating.toLocaleString(getIntlLocale()) }));
  if (update.completedAt) changes.push(t("importer.preview.dateChange", { date: formatReleaseDate(update.completedAt) }));
  return changes.join(" · ");
}

export function ImportPreview({ onCancel, onConfirm, plan, sourceLabel, unmatched }: ImportPreviewProps) {
  const queued = plan.creates.filter((entry) => entry.status === "queue").length;
  const [includeQueue, setIncludeQueue] = useState(true);
  const finalPlan = useMemo<ImportPlan>(() => (includeQueue ? plan : { ...plan, creates: plan.creates.filter((entry) => entry.status !== "queue") }), [includeQueue, plan]);
  const reviews = [...finalPlan.creates, ...finalPlan.updates.map((update) => update.entry), ...plan.unchanged].filter((entry) => entry.review).length;
  const total = finalPlan.creates.length + finalPlan.updates.length + (finalPlan.creates.length + finalPlan.updates.length === 0 ? reviews : 0);
  const byType = CATEGORIES.map((category) => ({ category, count: finalPlan.creates.filter((entry) => entry.type === category.id).length })).filter((entry) => entry.count > 0);

  return (
    <section className="flex flex-col gap-6 rounded-xl border border-noir-gold/25 bg-[#1a1a1e] p-6">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.24em] text-noir-gold">{t("importer.preview.eyebrow", { source: sourceLabel })}</p>
        <h2 className="mt-2 text-xl font-bold text-white">{t("importer.preview.title")}</h2>
        <p className="mt-1 text-sm text-neutral-400">{t("importer.preview.description")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: t("importer.preview.new"), value: finalPlan.creates.length },
          { label: t("importer.preview.updates"), value: finalPlan.updates.length },
          { label: t("importer.preview.unchanged"), value: plan.unchanged.length },
          { label: t("importer.preview.unmatched"), value: unmatched },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-white/10 bg-black/20 p-4">
            <p className="font-serif text-3xl font-extrabold text-white">{stat.value.toLocaleString(getIntlLocale())}</p>
            <p className="mt-1 text-xs text-neutral-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {(byType.length > 0 || reviews > 0) && (
        <div className="flex flex-wrap gap-2">
          {byType.map(({ category, count }) => (
            <span key={category.id} className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-neutral-200">
              <span className="text-noir-gold">{category.icon}</span>{count} {category.plural.toLowerCase()}
            </span>
          ))}
          {reviews > 0 && (
            <span className="flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-neutral-200">
              <PenLine size={14} className="text-noir-gold" />{t("importer.preview.reviews", { count: reviews })}
            </span>
          )}
        </div>
      )}

      {finalPlan.updates.length > 0 && (
        <details className="rounded-lg border border-white/10 bg-black/20 p-4 text-sm">
          <summary className="cursor-pointer font-semibold text-neutral-200">{t("importer.preview.whatChanges", { count: finalPlan.updates.length })}</summary>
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
              {queued === 1 ? t("importer.preview.queueOne") : t("importer.preview.queueMany", { count: queued })}
            </span>
            <span className="mt-1 block text-xs leading-5 text-neutral-500">
              {t(queued === 1 ? "importer.preview.queueHintOne" : "importer.preview.queueHintMany", { list: QUEUE_LIST_NAMES[sourceLabel] ?? t("importer.preview.laterList"), source: sourceLabel })}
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
      {finalPlan.creates.length > PREVIEW_LIMIT && <p className="-mt-3 text-xs text-neutral-500">{t("importer.preview.more", { count: finalPlan.creates.length - PREVIEW_LIMIT })}</p>}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/5 pt-5">
        <button type="button" onClick={onCancel} className="px-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400 hover:text-white">{t("common.cancel")}</button>
        <button
          type="button"
          disabled={total === 0}
          onClick={() => onConfirm(finalPlan)}
          className="flex h-11 items-center justify-center rounded-lg bg-noir-gold px-5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-black transition hover:bg-noir-champagne disabled:cursor-not-allowed disabled:opacity-45"
        >
          {total === 0 ? t("importer.preview.nothing") : t("importer.preview.confirm", { count: total })}
        </button>
      </div>
    </section>
  );
}
