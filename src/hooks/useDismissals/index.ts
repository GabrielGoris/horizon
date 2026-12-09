import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { attachSimilarTitles, createDismissal, deleteDismissal, fetchDismissals } from "../../services/dismissalService";
import type { DismissableMedia, MediaDismissal } from "../../services/dismissalService/types";
import type { MediaType } from "../../types";
import { t } from "../../i18n/index.ts";

const cache = new Map<MediaType, MediaDismissal[]>();
const loading = new Set<MediaType>();
const listeners = new Set<() => void>();
const EMPTY: MediaDismissal[] = [];

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function setDismissals(type: MediaType, dismissals: MediaDismissal[]) {
  cache.set(type, dismissals);
  emit();
}

function load(type: MediaType) {
  if (cache.has(type) || loading.has(type)) return;

  loading.add(type);
  fetchDismissals(type)
    .then((dismissals) => setDismissals(type, dismissals))
    .catch((error) => {
      console.warn("Não foi possível carregar as obras sem interesse.", error);
      setDismissals(type, []);
    })
    .finally(() => loading.delete(type));
}

export async function restoreDismissal(dismissal: MediaDismissal) {
  await deleteDismissal(dismissal.id);
  const current = cache.get(dismissal.media_type);
  if (current) setDismissals(dismissal.media_type, current.filter((item) => item.id !== dismissal.id));
}

export function useDismissals(type: MediaType) {
  const { notify } = useToast();
  const dismissals = useSyncExternalStore(subscribe, () => cache.get(type) ?? EMPTY, () => EMPTY);

  useEffect(() => {
    load(type);
  }, [type]);

  const undo = useCallback(async (dismissal: MediaDismissal) => {
    try {
      await restoreDismissal(dismissal);
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("app.naoFoiPossivelDesfazer"), message: t("app.tenteNovamente") });
    }
  }, [notify]);

  const dismiss = useCallback(async (media: DismissableMedia) => {
    try {
      const dismissal = await createDismissal(media);
      setDismissals(media.type, [dismissal, ...(cache.get(media.type) ?? []).filter((item) => item.id !== dismissal.id)]);
      notify({
        tone: "info",
        title: t("app.semInteresse"),
        message: t("app.lessLike", { title: media.title }),
        action: { label: t("app.desfazer"), onAction: () => void undo(dismissal) },
      });
      attachSimilarTitles(dismissal, media)
        .then((updated) => {
          const current = cache.get(media.type) ?? [];
          if (current.some((item) => item.id === updated.id)) setDismissals(media.type, current.map((item) => (item.id === updated.id ? updated : item)));
        })
        .catch((error) => console.warn("Não foi possível buscar obras parecidas.", error));
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("app.naoFoiPossivelSalvar"), message: error instanceof Error ? error.message : t("app.tenteNovamente") });
    }
  }, [notify, undo]);

  return { dismiss, dismissals, isLoaded: cache.has(type) };
}
