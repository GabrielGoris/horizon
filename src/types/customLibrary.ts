import type { PriorityItem } from "../services/wishlistService/types";

export type CustomFieldType =
  | "text"
  | "textarea"
  | "number"
  | "currency"
  | "date"
  | "url"
  | "boolean"
  | "select"
  | "multiselect";

export type CustomFieldPhase = "planning" | "completion";
export type CustomEntryStatus = "planned" | "completed";
export type CustomFieldValue = string | number | boolean | string[] | null;

export interface CustomCategoryField {
  id: string;
  category_id: string;
  user_id?: string;
  label: string;
  field_type: CustomFieldType;
  phase: CustomFieldPhase;
  required: boolean;
  options: string[];
  position: number;
}

export interface CustomLibraryCategory {
  id: string;
  user_id?: string;
  slug: string;
  name_singular: string;
  name_plural: string;
  description: string;
  icon: string;
  accent_color: string;
  planned_label: string;
  completed_label: string;
  position: number;
  is_public?: boolean;
  fields: CustomCategoryField[];
}

export interface CustomEntryPhoto {
  id: string;
  entry_id: string;
  storage_path: string;
  caption: string;
  position: number;
  signed_url?: string;
}

export interface CustomEntry {
  id: string;
  category_id: string;
  user_id?: string;
  title: string;
  cover_url: string;
  description: string;
  status: CustomEntryStatus;
  values: Record<string, CustomFieldValue>;
  completed_at?: string;
  created_at?: string;
  updated_at?: string;
  wishlist_position?: number | null;
  wishlist_added_at?: string | null;
  photos: CustomEntryPhoto[];
}

export interface CustomCategoryInput {
  is_public: boolean;
  name_singular: string;
  name_plural: string;
  description: string;
  icon: string;
  accent_color: string;
  planned_label: string;
  completed_label: string;
  fields: Array<Pick<CustomCategoryField, "id" | "label" | "field_type" | "phase" | "required" | "options">>;
}

export interface CustomEntryInput {
  completedAt?: string;
  title: string;
  cover_url: string;
  description: string;
  status: CustomEntryStatus;
  values: Record<string, CustomFieldValue>;
}

export type CustomPriorityItem = PriorityItem & {
  category: CustomLibraryCategory;
  entry: CustomEntry;
};

export type PublicCustomEntry = Pick<CustomEntry, "completed_at" | "cover_url" | "id" | "status" | "title">;

export type PublicCustomList = Pick<
  CustomLibraryCategory,
  "accent_color" | "completed_label" | "description" | "icon" | "id" | "name_plural" | "name_singular" | "planned_label" | "slug"
> & {
  entries: PublicCustomEntry[];
};
