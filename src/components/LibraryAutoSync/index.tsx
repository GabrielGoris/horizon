import { useEffect, useRef } from "react";
import { useSupporter } from "../../hooks/useSupporter";
import { t } from "../../i18n/index.ts";
import { fetchSyncConnections, isSyncDue, runSourceSync } from "../../services/syncService";
import { useToast } from "../ToastProvider/hooks/useToast";

const CHECK_INTERVAL_MS = 30 * 60 * 1000;
const SOURCE_LABELS = { anilist: "AniList", goodreads: "Goodreads", letterboxd: "Letterboxd", myanimelist: "MyAnimeList" } as const;

let isRunning = false;

export function LibraryAutoSync() {
  const { isSupporter } = useSupporter();
  const { notify } = useToast();
  const notifyRef = useRef(notify);

  useEffect(() => {
    notifyRef.current = notify;
  }, [notify]);

  useEffect(() => {
    if (!isSupporter) return;

    let isActive = true;

    const run = async () => {
      if (isRunning || (typeof navigator !== "undefined" && !navigator.onLine)) return;
      isRunning = true;

      try {
        const connections = (await fetchSyncConnections()).filter((connection) => isSyncDue(connection.last_synced_at));

        for (const connection of connections) {
          if (!isActive) break;
          const { result } = await runSourceSync(connection);
          if (isActive && result && result.created + result.updated > 0) {
            notifyRef.current({
              tone: "success",
              title: t("sync.toastTitle", { source: SOURCE_LABELS[connection.source] }),
              message: t("sync.toastMessage", { created: result.created, updated: result.updated }),
            });
          }
        }
      } catch (error) {
        console.warn("Não foi possível verificar as sincronizações.", error);
      } finally {
        isRunning = false;
      }
    };

    const firstRun = window.setTimeout(() => void run(), 8_000);
    const interval = window.setInterval(() => void run(), CHECK_INTERVAL_MS);

    return () => {
      isActive = false;
      window.clearTimeout(firstRun);
      window.clearInterval(interval);
    };
  }, [isSupporter]);

  return null;
}
