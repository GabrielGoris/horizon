import type { SupabaseClient } from "@supabase/supabase-js";
import { serverText } from "./i18n.js";
import { sendUserPush } from "./pushDelivery.js";

export type SocialEvent = "friend_request" | "friend_accepted" | "recommendation" | "recommendation_accepted";

type ProfileRow = {
  display_name: string;
  username: string;
};

type FriendshipRow = {
  addressee_id: string;
  id: string;
  requester_id: string;
};

type RecommendationRow = {
  id: string;
  media: { title?: string } | null;
  media_type: string;
  recipient_id: string;
  sender_id: string;
};

const SOCIAL_EVENTS: SocialEvent[] = ["friend_request", "friend_accepted", "recommendation", "recommendation_accepted"];
const MAX_IDS = 20;
const UUID_PATTERN = /^[0-9a-f-]{36}$/i;

export function parseSocialPayload(payload: { event?: unknown; ids?: unknown } | null) {
  const event = SOCIAL_EVENTS.find((candidate) => candidate === payload?.event);
  const ids = Array.isArray(payload?.ids)
    ? payload.ids.filter((id): id is string => typeof id === "string" && UUID_PATTERN.test(id)).slice(0, MAX_IDS)
    : [];

  return event && ids.length > 0 ? { event, ids } : null;
}

async function getSender(client: SupabaseClient, userId: string) {
  const { data } = await client
    .from("profiles")
    .select("username, display_name")
    .eq("user_id", userId)
    .maybeSingle();
  const profile = data as ProfileRow | null;

  return {
    name: profile ? profile.display_name || `@${profile.username}` : null,
    username: profile?.username ?? null,
  };
}

async function notifyFriendship(client: SupabaseClient, userId: string, event: "friend_request" | "friend_accepted", friendshipId: string) {
  const isRequest = event === "friend_request";
  const notifiedColumn = isRequest ? "request_notified_at" : "accepted_notified_at";
  const { data, error } = await client
    .from("friendships")
    .update({ [notifiedColumn]: new Date().toISOString() })
    .eq("id", friendshipId)
    .eq(isRequest ? "requester_id" : "addressee_id", userId)
    .eq("status", isRequest ? "pending" : "accepted")
    .is(notifiedColumn, null)
    .select("id, requester_id, addressee_id")
    .maybeSingle();

  if (error) throw error;
  if (!data) return 0;

  const friendship = data as FriendshipRow;
  const sender = await getSender(client, userId);
  const result = await sendUserPush(client, isRequest ? friendship.addressee_id : friendship.requester_id, (language) => ({
    body: serverText(language, isRequest ? "friendRequestBody" : "friendAcceptedBody", { name: sender.name ?? serverText(language, "someone") }),
    channelId: "horizon_social",
    route: isRequest || !sender.username ? "/friends" : `/u/${sender.username}`,
    tag: `friendship-${event}-${friendship.id}`,
    title: serverText(language, isRequest ? "friendRequestTitle" : "friendAcceptedTitle"),
  }));

  return result.sentCount;
}

async function notifyRecommendations(client: SupabaseClient, userId: string, ids: string[]) {
  const { data, error } = await client
    .from("recommendations")
    .update({ notified_at: new Date().toISOString() })
    .in("id", ids)
    .eq("sender_id", userId)
    .eq("status", "pending")
    .is("notified_at", null)
    .select("id, sender_id, recipient_id, media, media_type");

  if (error) throw error;

  const recommendations = (data ?? []) as RecommendationRow[];
  if (recommendations.length === 0) return 0;

  const sender = await getSender(client, userId);
  let sentCount = 0;

  for (const recommendation of recommendations) {
    const result = await sendUserPush(client, recommendation.recipient_id, (language) => ({
      body: serverText(language, "recommendationBody", {
        name: sender.name ?? serverText(language, "someone"),
        title: recommendation.media?.title ?? serverText(language, "aTitle"),
      }),
      channelId: "horizon_social",
      route: `/${recommendation.media_type}`,
      tag: `recommendation-${recommendation.id}`,
      title: serverText(language, "recommendationTitle"),
    }));
    sentCount += result.sentCount;
  }

  return sentCount;
}

async function notifyRecommendationAccepted(client: SupabaseClient, userId: string, recommendationId: string) {
  const { data, error } = await client
    .from("recommendations")
    .update({ accepted_notified_at: new Date().toISOString() })
    .eq("id", recommendationId)
    .eq("recipient_id", userId)
    .eq("status", "accepted")
    .is("accepted_notified_at", null)
    .select("id, sender_id, recipient_id, media, media_type")
    .maybeSingle();

  if (error) throw error;
  if (!data) return 0;

  const recommendation = data as RecommendationRow;
  const recipient = await getSender(client, userId);
  const result = await sendUserPush(client, recommendation.sender_id, (language) => ({
    body: serverText(language, "recommendationAcceptedBody", {
      name: recipient.name ?? serverText(language, "someone"),
      title: recommendation.media?.title ?? serverText(language, "yourRecommendation"),
    }),
    channelId: "horizon_social",
    route: recipient.username ? `/u/${recipient.username}` : "/",
    tag: `recommendation-accepted-${recommendation.id}`,
    title: serverText(language, "recommendationAcceptedTitle"),
  }));

  return result.sentCount;
}

export async function sendSocialNotification(client: SupabaseClient, userId: string, event: SocialEvent, ids: string[]) {
  if (event === "recommendation") return notifyRecommendations(client, userId, ids);
  if (event === "recommendation_accepted") return notifyRecommendationAccepted(client, userId, ids[0]);

  return notifyFriendship(client, userId, event, ids[0]);
}
