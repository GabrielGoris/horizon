import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import {
  createCustomEntry,
  deleteCustomEntry,
  deleteCustomEntryPhoto,
  fetchCustomEntries,
  updateCustomEntry,
} from "../../../../services/customLibraryService";
import type {
  CustomEntry,
  CustomEntryInput,
  CustomEntryPhoto,
  CustomFieldValue,
  CustomLibraryCategory,
} from "../../../../types/customLibrary";
import { getCompletionDateValue } from "../../../../utils/customLibrary/completionDate";
import { t } from "../../../../i18n/index.ts";

interface UseCustomEntriesWorkspaceOptions {
  category?: CustomLibraryCategory;
  isActive: boolean;
}

export function useCustomEntriesWorkspace({ category, isActive }: UseCustomEntriesWorkspaceOptions) {
  const { notify } = useToast();
  const [entries, setEntries] = useState<CustomEntry[]>([]);
  const [entriesError, setEntriesError] = useState("");
  const [isLoadingEntries, setIsLoadingEntries] = useState(false);
  const [loadedCategoryId, setLoadedCategoryId] = useState("");
  const [isEntryDialogOpen, setIsEntryDialogOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<CustomEntry | null>(null);
  const [entryBeingEdited, setEntryBeingEdited] = useState<CustomEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<CustomEntry | null>(null);
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const entriesRequestId = useRef(0);

  const refreshEntries = useCallback(async () => {
    const categoryId = category?.id;

    if (!categoryId) {
      setEntries([]);
      setLoadedCategoryId("");
      return;
    }

    const requestId = ++entriesRequestId.current;
    setIsLoadingEntries(true);
    setEntriesError("");

    try {
      const nextEntries = await fetchCustomEntries(category);
      if (entriesRequestId.current !== requestId) return;
      setEntries(nextEntries);
      setLoadedCategoryId(categoryId);
    } catch (loadError) {
      if (entriesRequestId.current !== requestId) return;
      console.error(loadError);
      setEntriesError(loadError instanceof Error ? loadError.message : t("custom.naoFoiPossivelCarregarOs"));
      setLoadedCategoryId(categoryId);
    } finally {
      if (entriesRequestId.current === requestId) setIsLoadingEntries(false);
    }
  }, [category]);

  useEffect(() => {
    if (!isActive || !category) {
      entriesRequestId.current += 1;
      return;
    }

    const categoryId = category.id;
    const requestId = ++entriesRequestId.current;

    fetchCustomEntries(category)
      .then((nextEntries) => {
        if (entriesRequestId.current !== requestId) return;
        setEntries(nextEntries);
        setEntriesError("");
        setLoadedCategoryId(categoryId);
      })
      .catch((loadError) => {
        if (entriesRequestId.current !== requestId) return;
        console.error(loadError);
        setEntriesError(loadError instanceof Error ? loadError.message : t("custom.naoFoiPossivelCarregarOs"));
        setLoadedCategoryId(categoryId);
      })
      .finally(() => {
        if (entriesRequestId.current === requestId) setIsLoadingEntries(false);
      });

    return () => {
      entriesRequestId.current += 1;
    };
  }, [category, isActive]);

  const openNewEntry = () => {
    setEntryBeingEdited(null);
    setIsEntryDialogOpen(true);
  };

  const openEntryEditor = (entry: CustomEntry) => {
    setEntryBeingEdited(entry);
    setSelectedEntry(null);
    setIsEntryDialogOpen(true);
  };

  const closeEntryDialog = () => {
    if (isSavingEntry) return;
    setIsEntryDialogOpen(false);
    setEntryBeingEdited(null);
  };

  const saveEntry = async (input: CustomEntryInput, photos: File[]) => {
    if (!category) return;

    setIsSavingEntry(true);
    const isEditing = Boolean(entryBeingEdited);

    try {
      if (entryBeingEdited) {
        setSelectedEntry(await updateCustomEntry(entryBeingEdited, input, photos));
      } else {
        await createCustomEntry(category.id, input, photos);
      }

      await refreshEntries();
      setIsEntryDialogOpen(false);
      setEntryBeingEdited(null);
      notify({
        tone: "success",
        title: isEditing ? t("custom.itemAtualizado") : t("custom.itemAdicionado"),
        message: isEditing ? t("custom.entryUpdated", { title: input.title }) : t("custom.entryAdded", { title: input.title }),
      });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.itemNaoSalvo"), message: t("custom.naoFoiPossivelSalvarEste") });
      throw error;
    } finally {
      setIsSavingEntry(false);
    }
  };

  const removeEntry = async (entry: CustomEntry) => {
    setEntryToDelete(entry);
  };

  const confirmRemoveEntry = async () => {
    if (!entryToDelete) return;

    setIsSavingEntry(true);

    try {
      await deleteCustomEntry(entryToDelete);
      await refreshEntries();
      setIsEntryDialogOpen(false);
      setSelectedEntry(null);
      setEntryBeingEdited(null);
      notify({ tone: "success", title: t("custom.itemExcluido"), message: t("custom.entryRemoved", { title: entryToDelete.title }) });
      setEntryToDelete(null);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.itemNaoExcluido"), message: t("custom.naoFoiPossivelExcluirEste") });
    } finally {
      setIsSavingEntry(false);
    }
  };

  const updateEntry = async (
    entry: CustomEntry,
    changes: Partial<Pick<CustomEntryInput, "completedAt" | "status" | "values">>,
    photos: File[] = [],
    openDossier = true,
  ) => {
    const nextStatus = changes.status ?? entry.status;
    const nextValues = changes.values ?? entry.values;
    const updatedEntry = await updateCustomEntry(entry, {
      title: entry.title,
      cover_url: entry.cover_url,
      description: entry.description,
      status: nextStatus,
      values: nextValues,
      completedAt: changes.completedAt ?? (nextStatus === "completed" && category
        ? getCompletionDateValue(category, nextValues, entry.completed_at)
        : undefined),
    }, photos);

    if (openDossier) setSelectedEntry(updatedEntry);
    await refreshEntries();
  };

  const changeEntryStatus = async (entry: CustomEntry, status: CustomEntry["status"], openDossier = true) => {
    try {
      await updateEntry(entry, { status }, [], openDossier);
      notify({ tone: "success", title: t("custom.estadoAtualizado"), message: t("custom.entryStatusChanged", { title: entry.title }) });
    } catch (statusError) {
      console.error(statusError);
      setEntriesError(statusError instanceof Error ? statusError.message : t("custom.naoFoiPossivelAlterarO"));
      notify({ tone: "error", title: t("custom.estadoNaoAtualizado"), message: t("custom.naoFoiPossivelAlterarO2") });
      if (!openDossier) throw statusError;
    }
  };

  const saveEntryCompletion = async (
    entry: CustomEntry,
    values: Record<string, CustomFieldValue>,
    completedAt: string,
  ) => {
    try {
      await updateEntry(entry, { completedAt, status: "completed", values });
      notify({ tone: "success", title: t("custom.registroSalvo"), message: t("custom.completionUpdated", { title: entry.title }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.registroNaoSalvo"), message: t("custom.naoFoiPossivelSalvarOs") });
      throw error;
    }
  };

  const addEntryPhotos = async (entry: CustomEntry, photos: File[]) => {
    try {
      await updateEntry(entry, {}, photos);
      notify({ tone: "success", title: t("custom.galeriaAtualizada"), message: photos.length === 1 ? t("custom.photoAddedOne") : t("custom.photosAdded", { count: photos.length }) });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.fotosNaoAdicionadas"), message: t("custom.naoFoiPossivelAtualizarA") });
      throw error;
    }
  };

  const removeEntryPhoto = async (entry: CustomEntry, photo: CustomEntryPhoto) => {
    try {
      await deleteCustomEntryPhoto(photo);
      setSelectedEntry({ ...entry, photos: entry.photos.filter((item) => item.id !== photo.id) });
      await refreshEntries();
      notify({ tone: "success", title: t("custom.fotoRemovida"), message: t("custom.aFotoFoiRemovidaDa") });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("custom.fotoNaoRemovida"), message: t("custom.naoFoiPossivelRemoverA2") });
      throw error;
    }
  };

  return {
    addEntryPhotos,
    cancelRemoveEntry: () => !isSavingEntry && setEntryToDelete(null),
    changeEntryStatus,
    closeEntryDialog,
    confirmRemoveEntry,
    entries,
    entriesError,
    entryBeingEdited,
    entryToDelete,
    isEntryDialogOpen,
    isLoadingEntries: Boolean(category) && (isLoadingEntries || loadedCategoryId !== category?.id),
    isSavingEntry,
    openEntryEditor,
    openNewEntry,
    refreshEntries,
    removeEntry,
    removeEntryPhoto,
    saveEntry,
    saveEntryCompletion,
    selectedEntry,
    selectEntry: setSelectedEntry,
  };
}
