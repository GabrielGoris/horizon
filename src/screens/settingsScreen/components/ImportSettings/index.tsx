import { AlertTriangle, CheckCircle2, LoaderCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { getIntlLocale, t } from "../../../../i18n/index.ts";
import type { ImportProgress } from "../../../../services/importService";
import { ImportPreview } from "./components/ImportPreview";
import { SourceCard } from "./components/SourceCard";
import { SyncSection } from "./components/SyncSection";
import { IMPORT_SOURCES } from "./consts";
import { useImportFlow } from "./hooks/useImportFlow";

const PHASE_LABELS: Record<ImportProgress["phase"], string> = {
  importing: t("importer.phases.importing"),
  reading: t("importer.phases.reading"),
  resolving: t("importer.phases.resolving"),
};

function ProgressPanel({ progress, sourceLabel }: { progress: ImportProgress; sourceLabel: string }) {
  const percent = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#1a1a1e] p-6" aria-live="polite">
      <div className="flex items-center gap-3">
        <LoaderCircle size={18} className="animate-spin text-noir-gold" />
        <div>
          <p className="text-sm font-bold text-white">{PHASE_LABELS[progress.phase]}</p>
          <p className="text-xs text-neutral-500">{sourceLabel}{progress.total ? ` · ${t("importer.progressOf", { done: progress.done.toLocaleString(getIntlLocale()), total: progress.total.toLocaleString(getIntlLocale()) })}` : ""}</p>
        </div>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
        <div className="h-full rounded-full bg-noir-gold transition-[width] duration-300" style={{ width: `${progress.total ? percent : 8}%` }} />
      </div>
      <p className="text-xs text-neutral-500">{t("importer.keepOpen")}</p>
    </section>
  );
}

export function ImportSettings() {
  const flow = useImportFlow();
  const { state } = flow;
  const sourceLabel = "source" in state ? IMPORT_SOURCES.find((source) => source.id === state.source)?.label ?? "" : "";

  return (
    <div className="flex flex-col gap-6">
      {flow.error && (
        <p role="alert" className="flex items-start gap-3 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" /> {flow.error}
        </p>
      )}

      {(state.step === "working" || state.step === "importing") && <ProgressPanel progress={state.progress} sourceLabel={sourceLabel} />}

      {state.step === "preview" && (
        <ImportPreview
          plan={state.plan}
          sourceLabel={sourceLabel}
          unmatched={state.unmatched}
          onCancel={flow.reset}
          onConfirm={(plan) => void flow.confirm(state.source, plan)}
        />
      )}

      {state.step === "done" && (
        <section className="flex flex-col gap-4 rounded-xl border border-emerald-300/20 bg-emerald-400/[0.04] p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-emerald-300" />
            <h2 className="text-lg font-bold text-white">{t("importer.doneTitle", { source: sourceLabel })}</h2>
          </div>
          <p className="text-sm text-neutral-300">
            {t("importer.doneSummary", { created: state.result.created.toLocaleString(getIntlLocale()), updated: state.result.updated.toLocaleString(getIntlLocale()) })}
            {state.result.reviews ? ` ${t("importer.doneReviews", { count: state.result.reviews })}` : ""}
          </p>
          {state.result.failed.length > 0 && (
            <details className="text-sm text-neutral-400">
              <summary className="cursor-pointer text-red-200">{t("importer.failedCount", { count: state.result.failed.length })}</summary>
              <ul className="mt-2 max-h-48 list-disc overflow-y-auto pl-5">
                {state.result.failed.map((failure, index) => <li key={`${failure.title}-${index}`}>{failure.title}: {failure.message}</li>)}
              </ul>
            </details>
          )}
          <div className="flex flex-wrap gap-3">
            <Link to="/" className="flex h-10 items-center rounded-lg bg-noir-gold px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black hover:bg-noir-champagne">{t("importer.seeShelf")}</Link>
            <button type="button" onClick={flow.reset} className="flex h-10 items-center rounded-lg border border-white/10 px-4 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-300 hover:border-white/25">{t("importer.importAnother")}</button>
          </div>
        </section>
      )}

      {(state.step === "idle" || state.step === "done") && (
        <div className="grid gap-4 md:grid-cols-2">
          {IMPORT_SOURCES.map((source) => (
            <SourceCard
              key={source.id}
              source={source}
              disabled={flow.isBusy}
              onFiles={(files) => void flow.start(source.id, { files })}
              onUserName={(userName) => void flow.start(source.id, { userName })}
            />
          ))}
        </div>
      )}

      <SyncSection />
    </div>
  );
}
