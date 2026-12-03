import type { FieldErrors, UseFormGetValues, UseFormRegister, UseFormSetValue } from "react-hook-form";
import type { CreateMediaDTO } from "../../../../schemas/media/dto/create-media.dto";
import type { MediaCatalogSearch } from "../../hooks/useMediaCatalogSearch";
import type { QuickAddState, QuickAddTarget } from "../../../../hooks/useQuickAdd/types";
import type { AddMediaFieldCopy } from "../../types";

export type BasicInfoFieldsProps = {
  catalogSearch: MediaCatalogSearch;
  getQuickAddState: (target: QuickAddTarget) => QuickAddState;
  onQuickAdd: (target: QuickAddTarget) => void;
  copy: AddMediaFieldCopy;
  errorClass: string;
  errors: FieldErrors<CreateMediaDTO>;
  getValues: UseFormGetValues<CreateMediaDTO>;
  inputClass: string;
  labelClass: string;
  onMediaFormatChange: (mediaFormat: "movie" | "series") => void;
  register: UseFormRegister<CreateMediaDTO>;
  selectedType: CreateMediaDTO["type"];
  setValue: UseFormSetValue<CreateMediaDTO>;
};

export type CoverDetailsFieldsProps = {
  catalogSearch: MediaCatalogSearch;
  copy: AddMediaFieldCopy;
  backdropValue?: string;
  coverValue?: string;
  errorClass: string;
  errors: FieldErrors<CreateMediaDTO>;
  inputClass: string;
  labelClass: string;
  metaValue?: string;
  mediaFormat: "movie" | "series";
  onMediaFormatChange: (mediaFormat: "movie" | "series") => void;
  ratingValue?: string;
  register: UseFormRegister<CreateMediaDTO>;
  selectedType: CreateMediaDTO["type"];
  setValue: UseFormSetValue<CreateMediaDTO>;
  statusValue?: CreateMediaDTO["status"];
  onUpload: (file: File, kind: "cover" | "backdrop") => void | Promise<void>;
  isUploading?: boolean;
};

export type FormActionsProps = {
  isCatalogSelectionLoading: boolean;
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmitWithPriority: () => void;
};

export type CompletionRatingFieldProps = {
  ratingValue?: string;
  setValue: UseFormSetValue<CreateMediaDTO>;
};

export type GamePlatformFieldProps = {
  metaValue?: string;
  setValue?: UseFormSetValue<CreateMediaDTO>;
  onChange?: (value: string) => void;
};
