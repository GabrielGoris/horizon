import { useCallback, useEffect, useRef, useState } from "react";
import {
  loadAniListEntries,
  prepareImport,
  readGoodreadsFile,
  readLetterboxdFiles,
  readMyAnimeListFile,
  resolveImportEntries,
  runImport,
} from "../../../../../../services/importService";
import type { ImportEntry, ImportPlan, ImportSource, ResolvedImportEntry } from "../../../../../../services/importService";
import { t } from "../../../../../../i18n/index.ts";
import type { ImportFlowState } from "../../types";

async function readEntries(source: ImportSource, files: File[]) {
  if (source === "letterboxd") return readLetterboxdFiles(files);
  if (source === "goodreads") return readGoodreadsFile(files[0]);

  const lists = await Promise.all(files.map(readMyAnimeListFile));
  return lists.flat();
}

export function useImportFlow() {
  const [state, setState] = useState<ImportFlowState>({ step: "idle" });
  const [error, setError] = useState<string | null>(null);
  const runId = useRef(0);
  const isBusy = state.step === "working" || state.step === "importing";

  useEffect(() => {
    if (!isBusy) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };

    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isBusy]);

  const finishPreparing = useCallback(async (source: ImportSource, id: number, resolved: ResolvedImportEntry[]) => {
    const plan = await prepareImport(resolved);
    if (runId.current !== id) return;

    const unmatched = plan.creates.filter((entry) => !entry.isMatched).length;
    setState({ plan, source, step: "preview", unmatched });
  }, []);

  const start = useCallback(async (source: ImportSource, input: { files?: File[]; userName?: string }) => {
    const id = runId.current + 1;
    runId.current = id;
    setError(null);
    setState({ progress: { done: 0, phase: "reading", total: 0 }, source, step: "working" });

    try {
      let resolved: ResolvedImportEntry[];

      if (source === "anilist") {
        resolved = await loadAniListEntries(input.userName ?? "");
      } else {
        const entries: ImportEntry[] = await readEntries(source, input.files ?? []);
        resolved = await resolveImportEntries(source, entries, (progress) => {
          if (runId.current === id) setState({ progress, source, step: "working" });
        });
      }

      if (runId.current !== id) return;
      if (!resolved.length) throw new Error(t("importer.errors.noEntries"));

      await finishPreparing(source, id, resolved);
    } catch (startError) {
      if (runId.current !== id) return;
      console.error(startError);
      setError(startError instanceof Error ? startError.message : t("importer.errors.generic"));
      setState({ step: "idle" });
    }
  }, [finishPreparing]);

  const confirm = useCallback(async (source: ImportSource, plan: ImportPlan) => {
    const id = runId.current + 1;
    runId.current = id;
    setState({ progress: { done: 0, phase: "importing", total: plan.creates.length + plan.updates.length }, source, step: "importing" });

    const result = await runImport(plan, (progress) => {
      if (runId.current === id) setState({ progress, source, step: "importing" });
    });

    if (runId.current === id) setState({ result, source, step: "done" });
  }, []);

  const reset = useCallback(() => {
    runId.current += 1;
    setError(null);
    setState({ step: "idle" });
  }, []);

  return { confirm, error, isBusy, reset, start, state };
}
