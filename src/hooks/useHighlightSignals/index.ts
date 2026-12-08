import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { fetchSentRecommendationCounts } from "../../services/recommendationService";
import { fetchMyReviewSignals } from "../../services/reviewService";
import type { HighlightSignals } from "../../utils/libraryStats";
import { t } from "../../i18n/index.ts";

export function useHighlightSignals(enabled: boolean) {
  const [signals, setSignals] = useState<HighlightSignals | undefined>(undefined);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    supabase.auth.getUser()
      .then(({ data }) => {
        if (!data.user) throw new Error(t("app.usuarioNaoAutenticado"));
        const userId = data.user.id;
        return Promise.all([
          fetchMyReviewSignals(userId).catch(() => new Map()),
          fetchSentRecommendationCounts(userId).catch(() => new Map()),
        ]);
      })
      .then(([reviews, recommendations]) => {
        if (isMounted) setSignals({ recommendations, reviews });
      })
      .catch((error) => console.warn("Não foi possível carregar os destaques.", error));

    return () => {
      isMounted = false;
    };
  }, [enabled]);

  return signals;
}
