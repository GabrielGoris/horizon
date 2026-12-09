import { useEffect } from "react";
import { fetchBooksWithExternalCovers, persistBookCover } from "../../services/bookCoverService";
import { fetchMedia } from "../../services/mediaService";
import { LIBRARY_UPDATED_EVENT, notifyLibraryUpdated } from "../../utils/libraryEvents";
import type { BookCoverSyncProps } from "./types";

const FIRST_RUN_DELAY_MS = 15_000;
const UPDATE_DELAY_MS = 4_000;
const MAX_PER_RUN = 20;

const attempted = new Set<string>();
let isRunning = false;

export function BookCoverSync({ userId }: BookCoverSyncProps) {
  useEffect(() => {
    let isActive = true;
    let timer: number | undefined;

    const run = async () => {
      if (isRunning || !navigator.onLine) return;
      isRunning = true;

      try {
        const pending = (await fetchBooksWithExternalCovers(userId)).filter((row) => !attempted.has(row.id)).slice(0, MAX_PER_RUN);
        let changed = 0;

        for (const row of pending) {
          if (!isActive) break;
          attempted.add(row.id);
          const cover = await persistBookCover(row.id).catch(() => null);
          if (cover && cover !== row.cover) changed += 1;
        }

        if (changed > 0) {
          await fetchMedia({ forceRemote: true }).catch(() => null);
          notifyLibraryUpdated();
        }
      } catch (error) {
        console.warn(error);
      } finally {
        isRunning = false;
      }
    };

    const schedule = (delay: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void run(), delay);
    };
    const handleUpdate = () => schedule(UPDATE_DELAY_MS);

    schedule(FIRST_RUN_DELAY_MS);
    window.addEventListener(LIBRARY_UPDATED_EVENT, handleUpdate);

    return () => {
      isActive = false;
      window.clearTimeout(timer);
      window.removeEventListener(LIBRARY_UPDATED_EVENT, handleUpdate);
    };
  }, [userId]);

  return null;
}
