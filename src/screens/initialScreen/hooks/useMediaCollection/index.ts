import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import type { AudiovisualCompletionDTO, BookCompletionDTO, GameCompletionDTO, UpdateMediaDetailsDTO } from "../../../../schemas/media";
import {
  applyAudiovisualCompletion,
  applyBookCompletion,
  applyGameCompletion,
  completeMedia,
  deleteMedia,
  applyMediaDetails,
  fetchWishlistMedia,
  fetchMediaItem,
  fetchMedia,
  markMediaAsComplete,
  saveAudiovisualCompletion,
  saveBookCompletion,
  saveGameCompletion,
  syncOfflineMediaChanges,
  updateMediaMeta,
  updateMediaRating,
  updateMediaDetails,
  updateMediaStatus,
} from "../../../../services/mediaService";
import { removeMediaFromWishlist } from "../../../../services/wishlistService";
import type { MediaItem, MediaStatus } from "../../../../types";
import { LIBRARY_UPDATED_EVENT, OFFLINE_SYNC_ISSUES_EVENT, notifyLibraryUpdated, type OfflineSyncIssues } from "../../../../utils/libraryEvents";
import { t } from "../../../../i18n/index.ts";

export function useMediaCollection({ skipInitialLoad = false }: { skipInitialLoad?: boolean } = {}) {
  const { notify } = useToast();
  const [collection, setCollection] = useState<MediaItem[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(!skipInitialLoad);
  const [mediaLoadError, setMediaLoadError] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null);
  const [mediaToDelete, setMediaToDelete] = useState<MediaItem | null>(null);
  const [isDeletingMedia, setIsDeletingMedia] = useState(false);

  useEffect(() => {
    if (skipInitialLoad) return undefined;

    let isMounted = true;

    fetchMedia()
      .then((media) => {
        if (isMounted) {
          setCollection(media);
          setMediaLoadError("");
        }
      })
      .catch((error) => {
        console.error(error);
        if (isMounted) {
          const isPermissionError = typeof error === "object"
            && error !== null
            && "code" in error
            && error.code === "42501";

          setMediaLoadError(
            isPermissionError
              ? t("library.oSupabaseRecusouOAcesso")
              : t("library.naoFoiPossivelCarregarA2")
          );
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingMedia(false);
      });

    return () => {
      isMounted = false;
    };
  }, [skipInitialLoad]);

  const refreshMedia = useCallback(async (forceRemote = false) => {
    setIsLoadingMedia(true);

    try {
      const media = await fetchMedia({ forceRemote });

      setCollection(media);
      setMediaLoadError("");

      return media;
    } catch (error) {
      console.error(error);
      setMediaLoadError(t("library.naoFoiPossivelAtualizarA3"));
      throw error;
    } finally {
      setIsLoadingMedia(false);
    }
  }, []);

  useEffect(() => {
    if (skipInitialLoad) return undefined;

    const handleLibraryUpdate = () => {
      void refreshMedia(true).catch(() => undefined);
    };

    window.addEventListener(LIBRARY_UPDATED_EVENT, handleLibraryUpdate);

    return () => {
      window.removeEventListener(LIBRARY_UPDATED_EVENT, handleLibraryUpdate);
    };
  }, [refreshMedia, skipInitialLoad]);

  useEffect(() => {
    const handleReconnect = () => {
      void syncOfflineMediaChanges()
        .then(async (didSync) => {
          if (!didSync) return false;

          if (skipInitialLoad) {
            notifyLibraryUpdated();
            return true;
          }

          await refreshMedia(true);
          return true;
        })
        .then((didSync) => {
          if (didSync) {
            notify({ tone: "success", title: t("library.bibliotecaSincronizada"), message: t("library.asAlteracoesFeitasOfflineForam") });
          }
        })
        .catch((error) => console.error("Não foi possível sincronizar a biblioteca:", error));
    };

    window.addEventListener("online", handleReconnect);

    return () => window.removeEventListener("online", handleReconnect);
  }, [notify, refreshMedia, skipInitialLoad]);

  useEffect(() => {
    const handleSyncIssues = (event: Event) => {
      const { conflicts, failed, gone } = (event as CustomEvent<OfflineSyncIssues>).detail;
      const parts: string[] = [];

      if (conflicts) parts.push(conflicts === 1 ? t("library.conflictsOne", { count: conflicts }) : t("library.conflictsMany", { count: conflicts }));
      if (gone) parts.push(`${gone} ${gone === 1 ? t("library.alteracaoFoiIgnoradaPorqueO") : t("library.alteracoesForamIgnoradasPorqueOs")}.`);
      if (failed) parts.push(`${failed} ${failed === 1 ? t("library.alteracaoNaoPodeSerEnviada") : t("library.alteracoesNaoPuderamSerEnviadas")}.`);

      if (parts.length) notify({ tone: "warning", title: t("library.sincronizacaoRevisada"), message: parts.join(" ") });
    };

    window.addEventListener(OFFLINE_SYNC_ISSUES_EVENT, handleSyncIssues);

    return () => window.removeEventListener(OFFLINE_SYNC_ISSUES_EVENT, handleSyncIssues);
  }, [notify]);

  const updateMedia = useCallback((updatedMedia: MediaItem, openDossier = true) => {
    setCollection((currentCollection) =>
      currentCollection.map((media) => (media.id === updatedMedia.id ? updatedMedia : media))
    );
    if (openDossier) setSelectedMedia(updatedMedia);
  }, []);

  const openMediaById = useCallback(async (mediaId: string) => {
    const item = await fetchMediaItem({ id: mediaId });
    if (item) setSelectedMedia(item);
    return item;
  }, []);

  const handleUpdateMediaStatus = useCallback(async (item: MediaItem, status: MediaStatus, openDossier = true) => {
    try {
      if (status === "complete") {
        await completeMedia(item);
      } else {
        await updateMediaStatus(item.id, status);
      }
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.statusNaoAtualizado"), message: t("library.naoFoiPossivelAtualizarO") });
      if (!openDossier) throw error;
      return;
    }

    if (status === "complete" && item.wishlist_position) {
      try {
        await removeMediaFromWishlist(await fetchWishlistMedia(item.type), item);
      } catch (error) {
        console.error(error);
        notify({ tone: "warning", title: t("library.obraConcluida"), message: t("library.aConclusaoFoiSalvaMas") });
      }
    }

    updateMedia(
      status === "complete"
        ? { ...markMediaAsComplete(item), wishlist_position: undefined, wishlist_added_at: undefined }
        : { ...item, status, completed_year: undefined },
      openDossier,
    );
    notify({ tone: "success", title: t("library.statusAtualizado"), message: t("library.statusChangedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleCompleteMedia = useCallback(async (item: MediaItem) => {
    await handleUpdateMediaStatus(item, "complete");
  }, [handleUpdateMediaStatus]);

  const handleSaveAudiovisualCompletion = useCallback(async (item: MediaItem, completion: AudiovisualCompletionDTO) => {
    try {
      await saveAudiovisualCompletion(item.id, completion);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.ingressoNaoSalvo"), message: t("library.naoFoiPossivelSalvarOs") });
      return;
    }

    updateMedia(applyAudiovisualCompletion(item, completion));
    notify({ tone: "success", title: t("library.sessaoRegistrada"), message: t("library.dataSavedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleSaveBookCompletion = useCallback(async (item: MediaItem, completion: BookCompletionDTO) => {
    try {
      await saveBookCompletion(item.id, completion);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.leituraNaoSalva"), message: t("library.naoFoiPossivelSalvarOs2") });
      return;
    }

    updateMedia(applyBookCompletion(item, completion));
    notify({ tone: "success", title: t("library.leituraRegistrada"), message: t("library.dataSavedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleSaveGameCompletion = useCallback(async (item: MediaItem, completion: GameCompletionDTO) => {
    try {
      await saveGameCompletion(item.id, completion);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.memoryCardNaoSalvo"), message: t("library.naoFoiPossivelSalvarOs3") });
      return;
    }

    updateMedia(applyGameCompletion(item, completion));
    notify({ tone: "success", title: t("library.partidaRegistrada"), message: t("library.dataSavedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleUpdateMediaMeta = useCallback(async (item: MediaItem, meta: string) => {
    try {
      await updateMediaMeta(item.id, meta);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.plataformaNaoAtualizada"), message: t("library.naoFoiPossivelAlterarA") });
      return;
    }

    updateMedia({ ...item, meta });
    notify({ tone: "success", title: t("library.plataformaAtualizada"), message: t("library.platformChangedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleUpdateMediaRating = useCallback(async (item: MediaItem, rating: string) => {
    try {
      await updateMediaRating(item.id, rating);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.notaNaoSalva"), message: t("library.naoFoiPossivelAtualizarA") });
      return;
    }

    updateMedia({ ...item, rating });
    notify({ tone: "success", title: t("library.notaAtualizada"), message: t("library.ratingSavedMessage", { title: item.title }) });
  }, [notify, updateMedia]);

  const handleUpdateMediaDetails = useCallback(async (item: MediaItem, details: UpdateMediaDetailsDTO) => {
    try {
      await updateMediaDetails(item.id, details);
      updateMedia(applyMediaDetails(item, details));
      notify({ tone: "success", title: t("library.obraAtualizada"), message: t("library.detailsSaved", { title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.alteracoesNaoSalvas"), message: t("library.naoFoiPossivelAtualizarAs") });
      throw error;
    }
  }, [notify, updateMedia]);

  const confirmDeleteMedia = useCallback(async () => {
    if (!mediaToDelete) return;

    setIsDeletingMedia(true);
    try {
      await deleteMedia(mediaToDelete);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.obraNaoExcluida"), message: t("library.naoFoiPossivelRemoverA") });
      setIsDeletingMedia(false);
      return;
    }

    setIsDeletingMedia(false);
    setMediaToDelete(null);
    setSelectedMedia(null);
    setCollection((currentCollection) => currentCollection.filter((item) => item.id !== mediaToDelete.id));
    notify({ tone: "success", title: t("library.obraExcluida"), message: t("library.removedFromLibraryMessage", { title: mediaToDelete.title }) });
  }, [mediaToDelete, notify]);

  return {
    collection,
    confirmDeleteMedia,
    handleCompleteMedia,
    handleSaveBookCompletion,
    handleSaveGameCompletion,
    handleSaveAudiovisualCompletion,
    handleUpdateMediaMeta,
    handleUpdateMediaRating,
    handleUpdateMediaDetails,
    handleUpdateMediaStatus,
    isLoadingMedia,
    isDeletingMedia,
    mediaLoadError,
    mediaToDelete,
    openMediaById,
    refreshMedia,
    selectedMedia,
    setMediaToDelete,
    setSelectedMedia,
  };
}
