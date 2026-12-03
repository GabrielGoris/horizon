import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { addToMyQueue, findInMyLibrary, removeFromMyLibrary } from "../../services/libraryCopyService";
import type { MediaItem } from "../../types";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";

export function useCopyToLibrary() {
  const { notify } = useToast();
  const navigate = useNavigate();

  const undo = useCallback(async (created: MediaItem) => {
    try {
      await removeFromMyLibrary(created);
      notifyLibraryUpdated();
      notify({ tone: "info", title: "Adição desfeita", message: `“${created.title}” saiu da sua lista.` });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: "Não foi possível desfazer", message: "Remova a obra pelo dossiê." });
    }
  }, [notify]);

  return useCallback(async (item: MediaItem) => {
    const ownedId = await findInMyLibrary(item);

    if (ownedId) {
      notify({
        tone: "info",
        title: "Já está na sua biblioteca",
        message: `“${item.title}” já estava na sua lista.`,
        action: { label: "Abrir dossiê", onAction: () => navigate(`/dossier/${ownedId}`) },
      });
      return;
    }

    const created = await addToMyQueue(item);
    notifyLibraryUpdated();
    notify({
      tone: "success",
      title: "Adicionada à sua fila",
      message: `“${item.title}” entrou na sua lista como Na fila.`,
      action: { label: "Desfazer", onAction: () => void undo(created) },
    });
  }, [navigate, notify, undo]);
}
