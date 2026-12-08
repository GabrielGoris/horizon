import { supabase } from "../../lib/supabase";
import type { CreateMediaDTO } from "../../schemas/media/dto/create-media.dto";
import type { MediaItem, MediaStatus, MediaType } from "../../types";
import { createMedia, findExistingMediaId } from "../mediaService";
import { fetchProfilesByIds } from "../profileService";
import { sendSocialNotification } from "../pushNotificationService";
import { getRecommendationKey } from "../../utils/libraryStats";
import { toMediaSnapshot } from "../../utils/mediaSnapshot";
import type { AcceptRecommendationResult, PendingRecommendationCounts, Recommendation, RecommendationWithProfile } from "./types";
import { t } from "../../i18n/index.ts";

const RECOMMENDATION_LIMIT = 100;

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) throw new Error(t("errors.usuarioNaoAutenticado"));

  return data.user.id;
}

async function attachProfiles(recommendations: Recommendation[], currentUserId: string): Promise<RecommendationWithProfile[]> {
  const otherIds = recommendations.map((recommendation) => recommendation.sender_id === currentUserId ? recommendation.recipient_id : recommendation.sender_id);
  const profiles = new Map((await fetchProfilesByIds([...new Set(otherIds)])).map((profile) => [profile.user_id, profile]));

  return recommendations.flatMap((recommendation) => {
    const isSent = recommendation.sender_id === currentUserId;
    const profile = profiles.get(isSent ? recommendation.recipient_id : recommendation.sender_id);

    return profile ? [{ ...recommendation, direction: isSent ? "sent" as const : "received" as const, profile }] : [];
  });
}

export async function sendRecommendations(item: MediaItem, recipientIds: string[], message: string) {
  const senderId = await getCurrentUserId();
  const media = toMediaSnapshot(item);
  const { data, error } = await supabase
    .from("recommendations")
    .insert(recipientIds.map((recipientId) => ({
      sender_id: senderId,
      recipient_id: recipientId,
      media_type: item.type,
      media,
      message: message.trim(),
    })))
    .select("id");

  if (error) throw error;

  const ids = (data ?? []).map((row) => String((row as { id: string }).id));
  void sendSocialNotification("recommendation", ids).catch((notifyError) => console.warn("Não foi possível notificar a recomendação.", notifyError));

  return ids;
}

export async function fetchSentRecommendationCounts(userId: string) {
  const { data, error } = await supabase
    .from("recommendations")
    .select("media_type, media, recipient_id")
    .eq("sender_id", userId)
    .limit(1000);

  if (error) throw error;

  const recipients = new Map<string, Set<string>>();
  ((data ?? []) as Array<Pick<Recommendation, "media" | "media_type" | "recipient_id">>).forEach((row) => {
    if (!row.media?.title) return;
    const key = getRecommendationKey(row.media_type, row.media.title);
    recipients.set(key, (recipients.get(key) ?? new Set()).add(row.recipient_id));
  });

  return new Map([...recipients.entries()].map(([key, ids]) => [key, ids.size]));
}

export async function fetchPendingRecommendations(mediaType?: MediaType) {
  const userId = await getCurrentUserId();
  let request = supabase
    .from("recommendations")
    .select("*")
    .eq("recipient_id", userId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(RECOMMENDATION_LIMIT);

  if (mediaType) request = request.eq("media_type", mediaType);

  const { data, error } = await request;

  if (error) throw error;

  return attachProfiles((data ?? []) as Recommendation[], userId);
}

export async function fetchPendingRecommendationCounts(): Promise<PendingRecommendationCounts> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("recommendations")
    .select("media_type")
    .eq("recipient_id", userId)
    .eq("status", "pending")
    .limit(RECOMMENDATION_LIMIT);

  if (error) throw error;

  return (data ?? []).reduce<PendingRecommendationCounts>((counts, row) => {
    const type = (row as { media_type: MediaType }).media_type;
    return { ...counts, [type]: (counts[type] ?? 0) + 1 };
  }, {});
}

export async function fetchRecommendationForMedia(mediaItemId: string) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("recommendations")
    .select("*")
    .eq("recipient_id", userId)
    .eq("accepted_media_item_id", mediaItemId)
    .order("responded_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const [recommendation] = await attachProfiles([data as Recommendation], userId);
  return recommendation ?? null;
}

export async function acceptRecommendation(recommendation: Recommendation, status: MediaStatus): Promise<AcceptRecommendationResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error(t("errors.conecteSeAInternetPara"));
  }

  const media: CreateMediaDTO = {
    ...recommendation.media,
    type: recommendation.media_type,
    status,
  };
  const existingId = await findExistingMediaId(media);
  const mediaItemId = existingId ?? (await createMedia(media))?.id;

  if (!mediaItemId) throw new Error(t("errors.naoFoiPossivelAdicionarA"));

  const { error } = await supabase.rpc("accept_recommendation", {
    p_media_item_id: mediaItemId,
    p_recommendation_id: recommendation.id,
  });

  if (error) throw error;

  void sendSocialNotification("recommendation_accepted", [recommendation.id]).catch((notifyError) => console.warn("Não foi possível notificar a recomendação aceita.", notifyError));

  return { mediaItemId, wasAlreadyInLibrary: Boolean(existingId) };
}

export async function declineRecommendation(recommendationId: string) {
  const { error } = await supabase.rpc("decline_recommendation", { p_recommendation_id: recommendationId });

  if (error) throw error;
}
