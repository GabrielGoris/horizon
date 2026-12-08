import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { refreshPendingRecommendations, resetPendingRecommendations } from "../../hooks/usePendingRecommendations";
import { supabase } from "../../lib/supabase";
import { fetchProfilesByIds } from "../../services/profileService";
import { useToast } from "../ToastProvider/hooks/useToast";
import type { RecommendationChange, RecommendationNotifierProps } from "./types";
import { t } from "../../i18n/index.ts";

async function getProfileName(userId: string) {
  const [profile] = await fetchProfilesByIds([userId]).catch(() => []);
  return profile ? profile.display_name || `@${profile.username}` : null;
}

export function RecommendationNotifier({ session }: RecommendationNotifierProps) {
  const { notify } = useToast();
  const navigate = useNavigate();
  const userId = session.user.id;
  const announcedAcceptances = useRef(new Set<string>());

  useEffect(() => {
    void refreshPendingRecommendations();

    const handleFocus = () => void refreshPendingRecommendations();
    window.addEventListener("focus", handleFocus);

    const channel = supabase
      .channel(`recommendations:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "recommendations", filter: `recipient_id=eq.${userId}` }, (payload) => {
        const recommendation = payload.new as RecommendationChange;
        void refreshPendingRecommendations();
        void getProfileName(recommendation.sender_id).then((senderName) => notify({
          tone: "info",
          title: t("social.novaRecomendacao"),
          message: t("social.recommendedMessage", { name: senderName ?? t("social.umAmigo"), title: recommendation.media?.title ?? t("social.umaObra") }),
          action: { label: t("social.see"), onAction: () => navigate(`/${recommendation.media_type}`) },
        }));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "recommendations" }, () => {
        void refreshPendingRecommendations();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "recommendations", filter: `sender_id=eq.${userId}` }, (payload) => {
        const recommendation = payload.new as RecommendationChange;
        if (recommendation.status !== "accepted" || announcedAcceptances.current.has(recommendation.id)) return;
        announcedAcceptances.current.add(recommendation.id);

        void getProfileName(recommendation.recipient_id).then((recipientName) => notify({
          tone: "success",
          title: t("social.recomendacaoAceita"),
          message: t("social.recommendationAddedMessage", { name: recipientName ?? t("social.seuAmigo"), title: recommendation.media?.title ?? t("social.suaRecomendacao") }),
        }));
      })
      .subscribe();

    return () => {
      window.removeEventListener("focus", handleFocus);
      void supabase.removeChannel(channel);
      resetPendingRecommendations();
    };
  }, [navigate, notify, userId]);

  return null;
}
