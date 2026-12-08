import type { ImportPlan, ImportProgress, ImportResult, ImportSource } from "../../../../../services/importService";

export type ImportFlowState =
  | { step: "idle" }
  | { progress: ImportProgress; source: ImportSource; step: "working" }
  | { plan: ImportPlan; source: ImportSource; step: "preview"; unmatched: number }
  | { progress: ImportProgress; source: ImportSource; step: "importing" }
  | { result: ImportResult; source: ImportSource; step: "done" };

export type SourceDefinition = {
  accept?: string;
  description: string;
  howTo: string;
  id: ImportSource;
  kind: "file" | "username";
  label: string;
  link: string;
  multiple?: boolean;
  types: string;
};
