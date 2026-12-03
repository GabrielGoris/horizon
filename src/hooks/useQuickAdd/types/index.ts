import type { BookCatalogResult, GameCatalogResult, MovieCatalogResult } from "../../../services/types";
import type { MediaType } from "../../../types";

export type QuickAddTarget =
  | { kind: "book"; result: BookCatalogResult }
  | { kind: "game"; result: GameCatalogResult }
  | { kind: "movie"; result: MovieCatalogResult };

export type QuickAddState = "added" | "adding" | "exists" | "idle";

export interface UseQuickAddParams {
  onSuccess?: () => void | Promise<void>;
  selectedType: MediaType | null;
}
