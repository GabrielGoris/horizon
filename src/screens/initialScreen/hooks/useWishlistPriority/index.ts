import { useCallback, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import { fetchWishlistMedia } from "../../../../services/mediaService";
import { moveMediaToWishlist, removeMediaFromWishlist } from "../../../../services/wishlistService";
import type { MediaItem, MediaType } from "../../../../types";
import type { UseWishlistPriorityParams } from "../types";
import { t } from "../../../../i18n/index.ts";

export function useWishlistPriority({ refreshMedia }: UseWishlistPriorityParams) {
  const { notify } = useToast();
  const [mediaToPrioritize, setMediaToPrioritize] = useState<MediaItem | null>(null);
  const [managedWishlistType, setManagedWishlistType] = useState<MediaType | null>(null);
  const [wishlistItems, setWishlistItems] = useState<MediaItem[]>([]);
  const [isSavingWishlist, setIsSavingWishlist] = useState(false);
  const wishlistDialogCollection = mediaToPrioritize && !wishlistItems.some((item) => item.id === mediaToPrioritize.id)
    ? [mediaToPrioritize, ...wishlistItems]
    : wishlistItems;

  const loadWishlist = useCallback(async (type: MediaType) => {
    const items = await fetchWishlistMedia(type);
    setWishlistItems(items);
    return items;
  }, []);

  const openPrioritizeMedia = useCallback(async (item: MediaItem) => {
    try {
      await loadWishlist(item.type);
      setMediaToPrioritize(item);
      setManagedWishlistType(null);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.listaIndisponivel"), message: t("library.naoFoiPossivelCarregarA3") });
    }
  }, [loadWishlist, notify]);

  const openManagedWishlist = useCallback(async (type: MediaType) => {
    try {
      await loadWishlist(type);
      setManagedWishlistType(type);
      setMediaToPrioritize(null);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.listaIndisponivel"), message: t("library.naoFoiPossivelCarregarA3") });
    }
  }, [loadWishlist, notify]);

  const confirmWishlistPosition = useCallback(async (position: number, removedIds: string[] = []) => {
    if (!mediaToPrioritize) return;

    const wishlistCollection = wishlistItems.some((item) => item.id === mediaToPrioritize.id)
      ? wishlistItems
      : [mediaToPrioritize, ...wishlistItems];

    setIsSavingWishlist(true);
    try {
      await moveMediaToWishlist(wishlistCollection, mediaToPrioritize, position, removedIds);
      await Promise.all([refreshMedia(), loadWishlist(mediaToPrioritize.type)]);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.prioridadeNaoAtualizada"), message: t("library.naoFoiPossivelAtualizarA2") });
      return;
    } finally {
      setIsSavingWishlist(false);
    }

    setMediaToPrioritize(null);
    setManagedWishlistType(null);
    notify({ tone: "success", title: t("library.prioridadeAtualizada"), message: t("library.nowAtPosition", { position, title: mediaToPrioritize.title }) });
  }, [loadWishlist, mediaToPrioritize, notify, refreshMedia, wishlistItems]);

  const moveWishlistItem = useCallback(async (item: MediaItem, position: number) => {
    setIsSavingWishlist(true);
    try {
      await moveMediaToWishlist(wishlistItems, item, position);
      await Promise.all([refreshMedia(), loadWishlist(item.type)]);
      notify({ tone: "success", title: t("library.prioridadeAtualizada"), message: t("library.nowAtPosition", { position, title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.prioridadeNaoAtualizada"), message: t("library.naoFoiPossivelMoverEste") });
    } finally {
      setIsSavingWishlist(false);
    }
  }, [loadWishlist, notify, refreshMedia, wishlistItems]);

  const removeWishlistItem = useCallback(async (item: MediaItem) => {
    setIsSavingWishlist(true);
    try {
      await removeMediaFromWishlist(wishlistItems, item);
      await Promise.all([refreshMedia(), loadWishlist(item.type)]);
      notify({ tone: "success", title: t("library.prioridadeRemovida"), message: t("library.priorityRemovedMessage", { title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.itemNaoRemovido"), message: t("library.naoFoiPossivelRemoverO") });
    } finally {
      setIsSavingWishlist(false);
    }
  }, [loadWishlist, notify, refreshMedia, wishlistItems]);

  const cancelWishlistPriority = () => {
    if (!isSavingWishlist) {
      setMediaToPrioritize(null);
      setManagedWishlistType(null);
      setWishlistItems([]);
    }
  };

  return {
    cancelWishlistPriority,
    confirmWishlistPosition,
    isSavingWishlist,
    managedWishlistType,
    mediaToPrioritize,
    moveWishlistItem,
    removeWishlistItem,
    setManagedWishlistType: openManagedWishlist,
    setMediaToPrioritize: openPrioritizeMedia,
    wishlistDialogCollection,
  };
}

export type WishlistPriority = ReturnType<typeof useWishlistPriority>;
