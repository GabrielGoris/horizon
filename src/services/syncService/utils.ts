import type { SyncSource } from "./types/index.ts";

export const SYNC_INTERVAL_MS = 6 * 60 * 60 * 1000;

export function normalizeSyncAccount(source: SyncSource, input: string) {
  const value = input.trim().replace(/^@/, "");

  if (source === "goodreads") {
    const match = value.match(/(?:user\/show\/|list\/|list_rss\/)?(\d{3,12})/);
    return match ? match[1] : "";
  }

  const fromUrl = value.match(/(?:letterboxd\.com|anilist\.co\/user|myanimelist\.net\/(?:profile|animelist|mangalist))\/([^/?#]+)/i);
  const account = fromUrl ? fromUrl[1] : value;
  const pattern = source === "letterboxd" ? /^[A-Za-z0-9_]{1,40}$/ : /^[A-Za-z0-9_-]{2,30}$/;

  return pattern.test(account) ? account : "";
}

export function isSyncDue(lastSyncedAt: string | null, now = Date.now()) {
  if (!lastSyncedAt) return true;
  const last = Date.parse(lastSyncedAt);
  return !Number.isFinite(last) || now - last >= SYNC_INTERVAL_MS;
}
