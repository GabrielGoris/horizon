import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../../../components/ToastProvider/hooks/useToast";
import { refreshPendingRecommendations, usePendingRecommendations } from "../../../../hooks/usePendingRecommendations";
import { acceptRecommendation, declineRecommendation, fetchPendingRecommendations } from "../../../../services/recommendationService";
import type { RecommendationWithProfile } from "../../../../services/recommendationService/types";
import type { MediaStatus } from "../../../../types";
import type { UseRecommendationInboxParams } from "../types";
import { t } from "../../../../i18n/index.ts";

export function useRecommendationInbox({ scope, onAccepted, onOpenMedia }: UseRecommendationInboxParams) {
  const { notify } = useToast();
  const pendingCounts = usePendingRecommendations();
  const pendingForScope = scope === "all"
    ? Object.values(pendingCounts).reduce((total, count) => total + (count ?? 0), 0)
    : scope ? pendingCounts[scope] ?? 0 : 0;
  const [result, setResult] = useState<{ recommendations: RecommendationWithProfile[]; scope: string } | null>(null);
  const [selected, setSelected] = useState<RecommendationWithProfile | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!scope) return;

    let isMounted = true;

    fetchPendingRecommendations(scope === "all" ? undefined : scope)
      .then((recommendations) => {
        if (isMounted) setResult({ recommendations, scope });
      })
      .catch((error) => console.warn("Não foi possível carregar as recomendações.", error));

    return () => {
      isMounted = false;
    };
  }, [pendingForScope, scope]);

  const respond = useCallback(async (action: (recommendation: RecommendationWithProfile) => Promise<void>) => {
    if (!selected) return;

    setIsBusy(true);
    try {
      await action(selected);
      setResult((current) => current && {
        ...current,
        recommendations: current.recommendations.filter((recommendation) => recommendation.id !== selected.id),
      });
      setSelected(null);
      await refreshPendingRecommendations();
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("library.acaoNaoConcluida"), message: error instanceof Error ? error.message : t("library.tenteNovamente") });
    } finally {
      setIsBusy(false);
    }
  }, [notify, selected]);

  const accept = useCallback((status: MediaStatus) => respond(async (recommendation) => {
    const accepted = await acceptRecommendation(recommendation, status);
    await onAccepted();
    notify({
      tone: "success",
      title: t("library.adicionadaASuaLista"),
      message: accepted.wasAlreadyInLibrary
        ? t("library.alreadyRecommended", { title: recommendation.media.title })
        : t("library.addedAsRecommendation", { title: recommendation.media.title }),
      action: { label: t("library.abrirDossie"), onAction: () => onOpenMedia(accepted.mediaItemId) },
    });
  }), [notify, onAccepted, onOpenMedia, respond]);

  const decline = useCallback(() => respond((recommendation) => declineRecommendation(recommendation.id)), [respond]);

  return {
    accept,
    close: () => !isBusy && setSelected(null),
    decline,
    isBusy,
    open: setSelected,
    recommendations: scope && result?.scope === scope ? result.recommendations : [],
    selected,
  };
}

export type RecommendationInbox = ReturnType<typeof useRecommendationInbox>;
