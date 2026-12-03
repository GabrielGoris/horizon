import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { addToMyQueue, findInMyLibrary, removeFromMyLibrary } from "../../services/libraryCopyService";
import type { MediaItem } from "../../types";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import type { WantTooState } from "./types";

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
      notify({ tone: "info", title: "Adição desfeita", message: `“${item.title}” saiu da sua lista.` });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: "Não foi possível desfazer", message: "Remova a obra pelo dossiê." });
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
        title: "Adicionada à sua fila",
        message: `“${item.title}” entrou na sua lista como Na fila.`,
        action: { label: "Desfazer", onAction: () => void undo(created) },
      });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: "Não foi possível adicionar", message: error instanceof Error ? error.message : "Tente novamente." });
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
