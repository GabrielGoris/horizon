import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchRecommendationForMedia } from "../../../services/recommendationService";
import type { RecommendationWithProfile } from "../../../services/recommendationService/types";
import { ProfileAvatar } from "../../ProfileAvatar";
import type { RecommendedByProps } from "../types";
import { t } from "../../../i18n/index.ts";

export function RecommendedBy({ mediaItemId }: RecommendedByProps) {
  const [result, setResult] = useState<{ mediaItemId: string; recommendation: RecommendationWithProfile | null } | null>(null);

  useEffect(() => {
    let isMounted = true;

    fetchRecommendationForMedia(mediaItemId)
      .then((recommendation) => {
        if (isMounted) setResult({ mediaItemId, recommendation });
      })
      .catch((error) => console.warn("Não foi possível carregar a recomendação desta obra.", error));

    return () => {
      isMounted = false;
    };
  }, [mediaItemId]);

  const recommendation = result?.mediaItemId === mediaItemId ? result.recommendation : null;
  if (!recommendation) return null;

  const name = recommendation.profile.display_name || recommendation.profile.username;

  return (
    <section className="mt-6 rounded-xl border border-noir-gold/20 bg-noir-gold/[0.06] p-4">
      <Link to={`/u/${recommendation.profile.username}`} className="flex items-center gap-3 transition hover:opacity-85">
        <ProfileAvatar avatarUrl={recommendation.profile.avatar_url} name={name} />
        <span className="min-w-0">
          <span className="block font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-noir-gold">{t("dossier.recomendacaoDe")}</span>
          <strong className="block truncate text-sm text-white">{name}</strong>
        </span>
      </Link>
      {recommendation.message && <p className="mt-3 whitespace-pre-line text-sm leading-6 text-neutral-300">“{recommendation.message}”</p>}
    </section>
  );
}
