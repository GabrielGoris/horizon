import type { ImportSource } from "../../importService/types/index.ts";

export type SyncSource = ImportSource;

export type SyncConnection = {
  account: string;
  last_added: number;
  last_error: string | null;
  last_status: "error" | "ok" | null;
  last_synced_at: string | null;
  last_updated: number;
  source: SyncSource;
};
