import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { addToMyQueue, findInMyLibrary, removeFromMyLibrary } from "../../services/libraryCopyService";
import type { MediaItem } from "../../types";
import { notifyLibraryUpdated } from "../../utils/libraryEvents";
import { t } from "../../i18n/index.ts";

export function useCopyToLibrary() {
  const { notify } = useToast();
  const navigate = useNavigate();

  const undo = useCallback(async (created: MediaItem) => {
    try {
      await removeFromMyLibrary(created);
      notifyLibraryUpdated();
      notify({ tone: "info", title: t("addMedia.adicaoDesfeita"), message: t("addMedia.removedFromList", { title: created.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("addMedia.naoFoiPossivelDesfazer"), message: t("addMedia.removaAObraPeloDossie") });
    }
  }, [notify]);

  return useCallback(async (item: MediaItem) => {
    const ownedId = await findInMyLibrary(item);

    if (ownedId) {
      notify({
        tone: "info",
        title: t("addMedia.jaEstaNaSuaBiblioteca"),
        message: t("addMedia.alreadyInList", { title: item.title }),
        action: { label: t("addMedia.abrirDossie"), onAction: () => navigate(`/dossier/${ownedId}`) },
      });
      return;
    }

    const created = await addToMyQueue(item);
    notifyLibraryUpdated();
    notify({
      tone: "success",
      title: t("addMedia.adicionadaASuaFila"),
      message: t("addMedia.addedToQueue", { title: item.title }),
      action: { label: t("addMedia.desfazer"), onAction: () => void undo(created) },
    });
  }, [navigate, notify, undo]);
}
