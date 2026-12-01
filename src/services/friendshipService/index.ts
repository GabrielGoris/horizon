import { supabase } from "../../lib/supabase";
import { fetchProfilesByIds } from "../profileService";
import { sendFriendshipNotification } from "../pushNotificationService";
import type { Friendship, FriendshipRelation, FriendshipWithProfile } from "./types";

const UNIQUE_VIOLATION_CODE = "23505";

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) throw new Error("Usuário não autenticado.");

  return data.user.id;
}

export function getFriendshipRelation(friendship: Friendship | null, currentUserId: string, otherUserId: string): FriendshipRelation {
  if (currentUserId === otherUserId) return "self";
  if (!friendship) return "none";
  if (friendship.status === "accepted") return "friends";

  return friendship.requester_id === currentUserId ? "pending_sent" : "pending_received";
}

export async function fetchFriendships(): Promise<FriendshipWithProfile[]> {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("friendships")
    .select("*")
    .or(`requester_id.eq.${userId},addressee_id.eq.${userId}`)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const friendships = (data ?? []) as Friendship[];
  const otherIds = friendships.map((friendship) => friendship.requester_id === userId ? friendship.addressee_id : friendship.requester_id);
  const profiles = new Map((await fetchProfilesByIds(otherIds)).map((profile) => [profile.user_id, profile]));

  return friendships.flatMap((friendship) => {
    const otherId = friendship.requester_id === userId ? friendship.addressee_id : friendship.requester_id;
    const profile = profiles.get(otherId);
    const relation = getFriendshipRelation(friendship, userId, otherId);

    if (!profile || relation === "none" || relation === "self") return [];

    return [{ ...friendship, profile, relation }];
  });
}

export async function fetchFriendshipWith(otherUserId: string) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("friendships")
    .select("*")
    .or(`and(requester_id.eq.${userId},addressee_id.eq.${otherUserId}),and(requester_id.eq.${otherUserId},addressee_id.eq.${userId})`)
    .maybeSingle();

  if (error) throw error;

  return { currentUserId: userId, friendship: (data as Friendship | null) ?? null };
}

export async function sendFriendRequest(addresseeId: string) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("friendships")
    .insert({ requester_id: userId, addressee_id: addresseeId })
    .select("id")
    .single();

  if (error?.code === UNIQUE_VIOLATION_CODE) throw new Error("Já existe um pedido de amizade entre vocês.");
  if (error) throw error;

  return String(data.id);
}

export async function fetchPendingRequestCount() {
  const userId = await getCurrentUserId();
  const { count, error } = await supabase
    .from("friendships")
    .select("id", { count: "exact", head: true })
    .eq("addressee_id", userId)
    .eq("status", "pending");

  if (error) throw error;

  return count ?? 0;
}

export async function notifyFriendshipEvent(friendshipId: string, event: "request" | "accepted") {
  const { data } = await supabase.auth.getSession();
  const accessToken = data.session?.access_token;

  if (!accessToken) return;

  await sendFriendshipNotification(accessToken, friendshipId, event);
}

export async function acceptFriendRequest(friendshipId: string) {
  const { error } = await supabase.rpc("accept_friend_request", { p_friendship_id: friendshipId });

  if (error) throw error;
}

export async function removeFriendship(friendshipId: string) {
  const { error } = await supabase
    .from("friendships")
    .delete()
    .eq("id", friendshipId);

  if (error) throw error;
}
