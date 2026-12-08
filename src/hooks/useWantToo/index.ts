import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { addToMyQueue, findInMyLibrary, removeFromMyLibrary } from "../../services/libraryCopyService";
import type { MediaItem } from "../../types";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import type { WantTooState } from "./types";
import { t } from "../../i18n/index.ts";

export function useWantToo(item: MediaItem) {
  const { notify } = useToast();
  const [state, setState] = useState<WantTooState | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let isMounted = true;

    findInMyLibrary(item)
      .then((ownedId) => {
        if (isMounted) setState({ itemId: item.id, ownedId });
      })
      .catch((error) => {
        console.warn("Não foi possível conferir sua biblioteca.", error);
        if (isMounted) setState({ itemId: item.id, ownedId: null });
      });

    return () => {
      isMounted = false;
    };
  }, [item]);

  const undo = useCallback(async (created: MediaItem) => {
    try {
      await removeFromMyLibrary(created);
      notifyLibraryUpdated();
      setState({ itemId: item.id, ownedId: null });
      notify({ tone: "info", title: t("social.adicaoDesfeita"), message: t("social.removedFromList", { title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("social.naoFoiPossivelDesfazer"), message: t("social.removaAObraPeloDossie") });
    }
  }, [item, notify]);

  const add = useCallback(async () => {
    setIsBusy(true);

    try {
      const created = await addToMyQueue(item);
      notifyLibraryUpdated();
      setState({ itemId: item.id, ownedId: created.id });
      notify({
        tone: "success",
        title: t("social.adicionadaASuaFila"),
        message: t("social.addedToQueue", { title: item.title }),
        action: { label: t("social.undo"), onAction: () => void undo(created) },
      });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("social.naoFoiPossivelAdicionar"), message: error instanceof Error ? error.message : t("social.tenteNovamente") });
    } finally {
      setIsBusy(false);
    }
  }, [item, notify, undo]);

  const current = state?.itemId === item.id ? state : null;

  return {
    add,
    isBusy,
    isChecking: !current,
    ownedId: current?.ownedId ?? null,
  };
}
