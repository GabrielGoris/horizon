import { useState } from "react";
import { useConfirmUnsavedChanges, useUnsavedChanges } from "../../hooks/useUnsavedChanges";
import { X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createMediaSchema, type CreateMediaDTO } from "../../schemas/media/dto/create-media.dto";
import { createMedia, hasDuplicateMedia } from "../../services/mediaService";
import { uploadMediaAsset } from "../../services/mediaAssetService";
import type { MediaType } from "../../types";
import { DuplicateMediaDialog } from "../DuplicateMediaDialog";
import { useToast } from "../ToastProvider/hooks/useToast";
import { BasicInfoFields } from "./components/BasicInfoFields";
import { WatchProviders } from "../WatchProviders";
import { CoverDetailsFields } from "./components/CoverDetailsFields";
import { FormActions } from "./components/FormActions";
import { MediaTypePicker } from "./components/MediaTypePicker";
import { fieldCopy, getDefaultValues } from "./consts";
import { useMediaCatalogSearch } from "./hooks/useMediaCatalogSearch";
import { useQuickAdd } from "../../hooks/useQuickAdd";
import type { AddMediaDialogProps, PendingDuplicateMedia } from "./types";
import { t } from "../../i18n/index.ts";

export function AddMediaDialog({ availableTypes, isOpen, onClose, onOpenDossier, onSuccess, onPriorityCreate, initialType }: AddMediaDialogProps) {
  const { notify } = useToast();
  const requestDiscard = useConfirmUnsavedChanges();
  const [manualSelectedType, setManualSelectedType] = useState<MediaType | null>(null);
  const [mediaFormat, setMediaFormat] = useState<"movie" | "series">("movie");
  const [pendingDuplicate, setPendingDuplicate] = useState<PendingDuplicateMedia | null>(null);
  const [isConfirmingDuplicate, setIsConfirmingDuplicate] = useState(false);
  const [isUploadingAsset, setIsUploadingAsset] = useState(false);
  const {
    control,
    formState: { errors, isSubmitting, isDirty },
    getValues,
    handleSubmit,
    register,
    reset,
    setValue,
  } = useForm<CreateMediaDTO>({
    resolver: zodResolver(createMediaSchema),
    defaultValues: getDefaultValues(initialType ?? "games"),
  });
  const selectedType = initialType ?? manualSelectedType;
  const catalogSearch = useMediaCatalogSearch({ getValues, isOpen, selectedType, setValue });
  const quickAdd = useQuickAdd({ onSuccess, selectedType });
  const coverValue = useWatch({ control, name: "cover" });
  const backdropValue = useWatch({ control, name: "backdrop" });
  const metaValue = useWatch({ control, name: "meta" });
  const ratingValue = useWatch({ control, name: "rating" });
  const statusValue = useWatch({ control, name: "status" });

  const copy = selectedType ? fieldCopy[selectedType] : null;
  const inputClass = "w-full rounded-lg border border-white/10 bg-[#131315] px-4 py-3 text-sm text-white placeholder-neutral-600 outline-none transition-all focus:border-noir-gold focus:ring-1 focus:ring-noir-gold";
  const labelClass = "flex flex-col gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-400";
  const errorClass = "text-[10px] text-red-400 normal-case tracking-normal";

  const clearDialogState = (type = initialType ?? "games") => {
    setManualSelectedType(null);
    setMediaFormat("movie");
    setPendingDuplicate(null);
    setIsConfirmingDuplicate(false);
    reset(getDefaultValues(type));
    catalogSearch.clearCatalogSearch();
  };

  const selectType = (type: MediaType) => {
    requestDiscard(() => {
      setManualSelectedType(type);
      setMediaFormat("movie");
      reset(getDefaultValues(type));
      setValue("type", type);
      setValue("media_format", "movie");
      catalogSearch.clearCatalogSearch();
    });
  };

  const closeDialog = useUnsavedChanges(isDirty, isSubmitting || isConfirmingDuplicate || isUploadingAsset, () => {
    clearDialogState();
    onClose();
  });

  const updateMediaFormat = (nextMediaFormat: "movie" | "series") => {
    setMediaFormat(nextMediaFormat);
    setValue("media_format", nextMediaFormat, { shouldDirty: true, shouldValidate: true });
    setValue("runtime_minutes", "", { shouldDirty: true, shouldValidate: true });
    setValue("season_count", "", { shouldDirty: true, shouldValidate: true });
    setValue("episode_count", "", { shouldDirty: true, shouldValidate: true });
    if (selectedType === "movies" && nextMediaFormat === "movie" && getValues("status") === "incomplete") {
      setValue("status", "queue", { shouldDirty: true, shouldValidate: true });
    }
  };

  const handleAssetUpload = async (file: File, kind: "cover" | "backdrop") => {
    setIsUploadingAsset(true);
    try {
      const url = await uploadMediaAsset(file, kind);
      setValue(kind, url, { shouldDirty: true, shouldValidate: true });
    } catch (error) {
      notify({ tone: "error", title: t("addMedia.imagemNaoEnviada"), message: error instanceof Error ? error.message : t("addMedia.naoFoiPossivelEnviarA") });
      throw error;
    } finally {
      setIsUploadingAsset(false);
    }
  };

  const persistMedia = async (data: CreateMediaDTO, shouldPrioritize: boolean, allowDuplicate = false) => {
    try {
      if (!allowDuplicate && await hasDuplicateMedia(data)) {
        setPendingDuplicate({ data, shouldPrioritize });
        return;
      }

      const createdMedia = await createMedia(data);
      if (!createdMedia) return;

      setPendingDuplicate(null);
      await onSuccess();
      notify({
        action: {
          label: t("addMedia.abrirDossie"),
          onAction: () => onOpenDossier?.(createdMedia),
        },
        tone: "success",
        title: t("addMedia.obraAdicionada"),
        message: t("addMedia.addedToLibrary", { title: data.title }),
      });
      clearDialogState(data.type);
      onClose();

      if (shouldPrioritize && createdMedia) {
        await onPriorityCreate?.(createdMedia);
      }
    } catch (error) {
      console.error("Erro ao guardar:", error);
      notify({ tone: "error", title: t("addMedia.obraNaoAdicionada"), message: t("addMedia.naoFoiPossivelGuardarA") });
    }
  };

  const onSubmit = async (data: CreateMediaDTO, shouldPrioritize = false) => {
    if (!selectedType || catalogSearch.isCatalogSelectionLoading) return;

    const nextData = selectedType === "movies" || selectedType === "animes"
      ? { ...data, type: selectedType, media_format: mediaFormat }
      : { ...data, type: selectedType };

    await persistMedia(nextData, shouldPrioritize);
  };

  const confirmDuplicate = async () => {
    if (!pendingDuplicate || isConfirmingDuplicate) return;

    setIsConfirmingDuplicate(true);
    try {
      await persistMedia(pendingDuplicate.data, pendingDuplicate.shouldPrioritize, true);
    } finally {
      setIsConfirmingDuplicate(false);
    }
  };

  const isFormBusy = isSubmitting || catalogSearch.isCatalogSelectionLoading || isUploadingAsset;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <div
        className="flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#1a1a1e] shadow-2xl sm:max-h-[90vh]"
      >
        <div className="shrink-0 border-b border-white/5 px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold text-noir-champagne">
                {copy?.title ?? t("addMedia.adicionarAoCatalogo")}
              </h2>
              {!initialType && selectedType && (
                <button
                  type="button"
                  onClick={() => {
                    setManualSelectedType(null);
                    catalogSearch.clearCatalogSearch();
                  }}
                  className="mt-2 font-mono text-[10px] uppercase tracking-widest text-neutral-500 transition-colors hover:text-noir-gold"
                >
                  {t("addMedia.trocarTipo")}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={closeDialog}
              aria-label={t("addMedia.fechar")}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {!selectedType && (
          <div className="overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
            <MediaTypePicker availableTypes={availableTypes} onSelect={selectType} />
          </div>
        )}

        {selectedType && copy && (
          <form noValidate onSubmit={handleSubmit((data) => onSubmit(data))} className="flex min-h-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
              <div className="flex flex-col gap-6">
                <BasicInfoFields
                  catalogSearch={catalogSearch}
                  getQuickAddState={quickAdd.getState}
                  onQuickAdd={(target) => void quickAdd.quickAdd(target)}
                  copy={copy}
                  errorClass={errorClass}
                  errors={errors}
                  getValues={getValues}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  onMediaFormatChange={setMediaFormat}
                  register={register}
                  selectedType={selectedType}
                  setValue={setValue}
                />

                <CoverDetailsFields
                  catalogSearch={catalogSearch}
                  copy={copy}
                  coverValue={coverValue}
                  backdropValue={backdropValue}
                  errorClass={errorClass}
                  errors={errors}
                  inputClass={inputClass}
                  labelClass={labelClass}
                  metaValue={metaValue}
                  mediaFormat={mediaFormat}
                  onMediaFormatChange={updateMediaFormat}
                  ratingValue={ratingValue}
                  register={register}
                  selectedType={selectedType}
                  setValue={setValue}
                  statusValue={statusValue}
                  onUpload={handleAssetUpload}
                  isUploading={isUploadingAsset}
                />

                {catalogSearch.selectedWatchSource && selectedType === catalogSearch.selectedWatchSource.type && (
                  <WatchProviders source={catalogSearch.selectedWatchSource} />
                )}

                <label className={labelClass}>
                  {copy.descriptionLabel}
                  <textarea
                    rows={3}
                    placeholder={copy.descriptionPlaceholder}
                    {...register("description")}
                    className={`${inputClass} resize-none`}
                  />
                </label>
              </div>
            </div>

            <FormActions
              isCatalogSelectionLoading={catalogSearch.isCatalogSelectionLoading}
              isSubmitting={isFormBusy}
              onCancel={closeDialog}
              onSubmitWithPriority={handleSubmit((data) => onSubmit(data, true))}
            />
          </form>
        )}
      </div>

      {pendingDuplicate && (
        <DuplicateMediaDialog
          cover={pendingDuplicate.data.cover}
          isConfirming={isConfirmingDuplicate}
          onCancel={() => setPendingDuplicate(null)}
          onConfirm={confirmDuplicate}
          title={pendingDuplicate.data.title}
        />
      )}
    </div>
  );
}
