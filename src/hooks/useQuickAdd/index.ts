import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMedia, deleteMedia, findExistingMediaId } from "../../services/mediaService";
import type { MediaItem, MediaType } from "../../types";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import type { QuickAddState, QuickAddTarget, UseQuickAddParams } from "./types";
import { buildQuickAddMedia, getQuickAddKey } from "./utils";

export function useQuickAdd({ onSuccess, selectedType }: UseQuickAddParams) {
  const { notify } = useToast();
  const navigate = useNavigate();
  const [states, setStates] = useState<Record<string, QuickAddState>>({});

  const setState = useCallback((key: string, state: QuickAddState | null) => {
    setStates((current) => {
      const next = { ...current };
      if (state) next[key] = state;
      else delete next[key];
      return next;
    });
  }, []);

  const refreshLibrary = useCallback(async () => {
    if (onSuccess) await onSuccess();
    else notifyLibraryUpdated();
  }, [onSuccess]);

  const undo = useCallback(async (key: string, created: MediaItem) => {
    try {
      await deleteMedia(created);
      setState(key, null);
      await refreshLibrary();
      notify({ tone: "info", title: "Adição desfeita", message: `“${created.title}” saiu da sua lista.` });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: "Não foi possível desfazer", message: "Remova a obra pelo dossiê." });
    }
  }, [notify, refreshLibrary, setState]);

  const quickAdd = useCallback(async (target: QuickAddTarget, typeOverride?: MediaType) => {
    const type = typeOverride ?? selectedType;
    if (!type) return;

    const key = getQuickAddKey(target);
    if (states[key]) return;

    setState(key, "adding");

    try {
      const data = await buildQuickAddMedia(target, type);
      const existingId = await findExistingMediaId(data);

      if (existingId) {
        setState(key, "exists");
        notify({
          tone: "info",
          title: "Já está na sua biblioteca",
          message: `“${data.title}” já estava na sua lista.`,
          action: { label: "Abrir dossiê", onAction: () => navigate(`/dossier/${existingId}`) },
        });
        return;
      }

      const created = await createMedia(data);
      if (!created) throw new Error("Não foi possível adicionar a obra.");

      setState(key, "added");
      await refreshLibrary();
      notify({
        tone: "success",
        title: "Adicionada à sua fila",
        message: `“${data.title}” entrou na sua lista como Na fila.`,
        action: { label: "Desfazer", onAction: () => void undo(key, created) },
      });
    } catch (error) {
      console.error(error);
      setState(key, null);
      notify({ tone: "error", title: "Obra não adicionada", message: error instanceof Error ? error.message : "Tente novamente." });
    }
  }, [navigate, notify, refreshLibrary, selectedType, setState, states, undo]);

  const getState = useCallback((target: QuickAddTarget): QuickAddState => states[getQuickAddKey(target)] ?? "idle", [states]);

  return { getState, quickAdd };
}
