import type { SupabaseClient } from "@supabase/supabase-js";
import { serverText } from "./i18n.js";
import { loadPushDevices, removeInvalidTokens, sendLocalizedPush, sendUserPush } from "./pushDelivery.js";

export type SocialEvent = "follow" | "friend_request" | "friend_accepted" | "recommendation" | "recommendation_accepted" | "review";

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

const SOCIAL_EVENTS: SocialEvent[] = ["follow", "friend_request", "friend_accepted", "recommendation", "recommendation_accepted", "review"];
const REVIEW_PUSH_WINDOW_HOURS = 6;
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

async function notifyFollow(client: SupabaseClient, userId: string, followedId: string) {
  if (followedId === userId) return 0;

  const { data, error } = await client
    .from("follows")
    .update({ notified_at: new Date().toISOString() })
    .eq("follower_id", userId)
    .eq("followed_id", followedId)
    .is("notified_at", null)
    .select("followed_id")
    .maybeSingle();

  if (error) throw error;
  if (!data) return 0;

  const follower = await getSender(client, userId);
  const result = await sendUserPush(client, followedId, (language) => ({
    body: serverText(language, "followBody", { name: follower.name ?? serverText(language, "someone") }),
    channelId: "horizon_social",
    route: follower.username ? `/u/${follower.username}` : "/friends",
    tag: `follow-${userId}`,
    title: serverText(language, "followTitle"),
  }));

  return result.sentCount;
}

async function getAudience(client: SupabaseClient, userId: string) {
  const [followers, friendships] = await Promise.all([
    client.from("follows").select("follower_id").eq("followed_id", userId),
    client.from("friendships").select("requester_id, addressee_id").eq("status", "accepted").or(`requester_id.eq.${userId},addressee_id.eq.${userId}`),
  ]);

  if (followers.error) throw followers.error;
  if (friendships.error) throw friendships.error;

  const audience = new Set<string>();
  (followers.data ?? []).forEach((row) => audience.add((row as { follower_id: string }).follower_id));
  (friendships.data ?? []).forEach((row) => {
    const friendship = row as Pick<FriendshipRow, "addressee_id" | "requester_id">;
    audience.add(friendship.requester_id === userId ? friendship.addressee_id : friendship.requester_id);
  });
  audience.delete(userId);

  return [...audience];
}

async function reserveReviewWindow(client: SupabaseClient, userId: string) {
  const now = new Date();
  const { data, error } = await client
    .from("notification_deliveries")
    .upsert({
      kind: `review_push:${Math.floor(now.getUTCHours() / REVIEW_PUSH_WINDOW_HOURS)}`,
      period_start: now.toISOString().slice(0, 10),
      user_id: userId,
    }, { ignoreDuplicates: true, onConflict: "user_id,kind,period_start" })
    .select("id")
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

async function notifyReview(client: SupabaseClient, userId: string, reviewId: string) {
  const { data, error } = await client
    .from("reviews")
    .update({ notified_at: new Date().toISOString() })
    .eq("id", reviewId)
    .eq("user_id", userId)
    .is("notified_at", null)
    .select("id, media_item_id")
    .maybeSingle();

  if (error) throw error;
  if (!data) return 0;

  const audience = await getAudience(client, userId);
  if (!audience.length || !(await reserveReviewWindow(client, userId))) return 0;

  const [{ data: media }, author] = await Promise.all([
    client.from("media_items").select("title").eq("id", (data as { media_item_id: string }).media_item_id).maybeSingle(),
    getSender(client, userId),
  ]);
  const title = (media as { title?: string } | null)?.title;
  let sentCount = 0;

  for (let index = 0; index < audience.length; index += 500) {
    const devices = await loadPushDevices(client, audience.slice(index, index + 500));
    const result = await sendLocalizedPush(devices, (language) => ({
      body: serverText(language, "reviewBody", {
        name: author.name ?? serverText(language, "someone"),
        title: title ?? serverText(language, "aTitle"),
      }),
      channelId: "horizon_social",
      route: "/feed",
      tag: `review-${reviewId}`,
      title: serverText(language, "reviewTitle"),
    }));
    await removeInvalidTokens(client, result.invalidTokens);
    sentCount += result.sentCount;
  }

  return sentCount;
}

export async function sendSocialNotification(client: SupabaseClient, userId: string, event: SocialEvent, ids: string[]) {
  if (event === "follow") return notifyFollow(client, userId, ids[0]);
  if (event === "review") return notifyReview(client, userId, ids[0]);
  if (event === "recommendation") return notifyRecommendations(client, userId, ids);
  if (event === "recommendation_accepted") return notifyRecommendationAccepted(client, userId, ids[0]);

  return notifyFriendship(client, userId, event, ids[0]);
}
