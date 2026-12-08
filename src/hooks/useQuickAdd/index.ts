import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createMedia, deleteMedia, findExistingMediaId } from "../../services/mediaService";
import type { MediaItem, MediaType } from "../../types";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import type { QuickAddState, QuickAddTarget, UseQuickAddParams } from "./types";
import { buildQuickAddMedia, getQuickAddKey } from "./utils";
import { t } from "../../i18n/index.ts";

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
      notify({ tone: "info", title: t("addMedia.adicaoDesfeita"), message: t("addMedia.removedFromList", { title: created.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("addMedia.naoFoiPossivelDesfazer"), message: t("addMedia.removaAObraPeloDossie") });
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
          title: t("addMedia.jaEstaNaSuaBiblioteca"),
          message: t("addMedia.alreadyInList", { title: data.title }),
          action: { label: t("addMedia.abrirDossie"), onAction: () => navigate(`/dossier/${existingId}`) },
        });
        return;
      }

      const created = await createMedia(data);
      if (!created) throw new Error(t("addMedia.naoFoiPossivelAdicionarA"));

      setState(key, "added");
      await refreshLibrary();
      notify({
        tone: "success",
        title: t("addMedia.adicionadaASuaFila"),
        message: t("addMedia.addedToQueue", { title: data.title }),
        action: { label: t("addMedia.desfazer"), onAction: () => void undo(key, created) },
      });
    } catch (error) {
      console.error(error);
      setState(key, null);
      notify({ tone: "error", title: t("addMedia.obraNaoAdicionada"), message: error instanceof Error ? error.message : t("addMedia.tenteNovamente") });
    }
  }, [navigate, notify, refreshLibrary, selectedType, setState, states, undo]);

  const getState = useCallback((target: QuickAddTarget): QuickAddState => states[getQuickAddKey(target)] ?? "idle", [states]);

  return { getState, quickAdd };
}
