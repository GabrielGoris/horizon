import { useCallback, useMemo, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import { fetchCustomWishlist, saveCustomWishlistPositions } from "../../../../services/customLibraryService";
import { buildPriorityPreview, getPreviewUpdates, getRemovalUpdates, withRemovedUpdates } from "../../../../services/wishlistService";
import type { CustomEntry, CustomLibraryCategory, CustomPriorityItem } from "../../../../types/customLibrary";
import { toCustomPriorityItem } from "../../../../utils/customLibrary/priority";
import type { UseCustomWishlistPriorityParams } from "../types";
import { t } from "../../../../i18n/index.ts";

export function useCustomWishlistPriority({ onChanged }: UseCustomWishlistPriorityParams) {
  const { notify } = useToast();
  const [entryToPrioritize, setEntryToPrioritize] = useState<CustomPriorityItem | null>(null);
  const [managedCategory, setManagedCategory] = useState<CustomLibraryCategory | null>(null);
  const [wishlistItems, setWishlistItems] = useState<CustomPriorityItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const dialogCollection = useMemo(
    () => entryToPrioritize && !wishlistItems.some((item) => item.id === entryToPrioritize.id)
      ? [entryToPrioritize, ...wishlistItems]
      : wishlistItems,
    [entryToPrioritize, wishlistItems],
  );

  const loadWishlist = useCallback(async (category: CustomLibraryCategory) => {
    const entries = await fetchCustomWishlist(category.id);
    const items = entries.map((entry) => toCustomPriorityItem(category, entry));
    setWishlistItems(items);
    return items;
  }, []);

  const openPrioritizeEntry = useCallback(async (category: CustomLibraryCategory, entry: CustomEntry) => {
    try {
      const items = await loadWishlist(category);
      setEntryToPrioritize(items.find((item) => item.id === entry.id) ?? toCustomPriorityItem(category, entry));
      setManagedCategory(null);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.listaIndisponivel"), message: t("custom.naoFoiPossivelCarregarA") });
    }
  }, [loadWishlist, notify]);

  const openManagedWishlist = useCallback(async (category: CustomLibraryCategory) => {
    try {
      await loadWishlist(category);
      setManagedCategory(category);
      setEntryToPrioritize(null);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.listaIndisponivel"), message: t("custom.naoFoiPossivelCarregarA") });
    }
  }, [loadWishlist, notify]);

  const confirmPosition = useCallback(async (position: number, removedIds: string[] = []) => {
    if (!entryToPrioritize) return;

    setIsSaving(true);
    try {
      const filteredCollection = removedIds.length
        ? dialogCollection.filter((entry) => entry.id === entryToPrioritize.id || !removedIds.includes(entry.id))
        : dialogCollection;
      const preview = buildPriorityPreview(filteredCollection, entryToPrioritize, position);
      await saveCustomWishlistPositions(withRemovedUpdates(preview, removedIds));
      await Promise.all([onChanged(), loadWishlist(entryToPrioritize.category)]);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.prioridadeNaoAtualizada"), message: t("custom.naoFoiPossivelAtualizarA2") });
      return;
    } finally {
      setIsSaving(false);
    }

    setEntryToPrioritize(null);
    setManagedCategory(null);
    notify({ tone: "success", title: t("custom.prioridadeAtualizada"), message: t("custom.nowAtPosition", { position, title: entryToPrioritize.title }) });
  }, [dialogCollection, entryToPrioritize, loadWishlist, notify, onChanged]);

  const moveItem = useCallback(async (item: CustomPriorityItem, position: number) => {
    setIsSaving(true);
    try {
      const preview = buildPriorityPreview(wishlistItems, item, position);
      await saveCustomWishlistPositions(getPreviewUpdates(preview));
      await Promise.all([onChanged(), loadWishlist(item.category)]);
      notify({ tone: "success", title: t("custom.prioridadeAtualizada"), message: t("custom.nowAtPosition", { position, title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.prioridadeNaoAtualizada"), message: t("custom.naoFoiPossivelMoverEste") });
    } finally {
      setIsSaving(false);
    }
  }, [loadWishlist, notify, onChanged, wishlistItems]);

  const removeItem = useCallback(async (item: CustomPriorityItem) => {
    setIsSaving(true);
    try {
      await saveCustomWishlistPositions(getRemovalUpdates(wishlistItems, item));
      await Promise.all([onChanged(), loadWishlist(item.category)]);
      notify({ tone: "success", title: t("custom.prioridadeRemovida"), message: t("library.priorityRemovedMessage", { title: item.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.itemNaoRemovido"), message: t("custom.naoFoiPossivelRemoverO") });
    } finally {
      setIsSaving(false);
    }
  }, [loadWishlist, notify, onChanged, wishlistItems]);

  const cancel = useCallback(() => {
    if (isSaving) return;
    setEntryToPrioritize(null);
    setManagedCategory(null);
    setWishlistItems([]);
  }, [isSaving]);

  return {
    cancel,
    confirmPosition,
    dialogCollection,
    entryToPrioritize,
    isSaving,
    managedCategory,
    moveItem,
    openManagedWishlist,
    openPrioritizeEntry,
    removeItem,
  };
}

export type CustomWishlistPriority = ReturnType<typeof useCustomWishlistPriority>;
