import { supabase } from "../../lib/supabase";
import { sendSocialNotification } from "../pushNotificationService";
import type { FollowCounts } from "./types";
import { t } from "../../i18n/index.ts";

export async function fetchFollowCounts(userId: string): Promise<FollowCounts> {
  const { data, error } = await supabase.rpc("get_follow_counts", { p_user_id: userId });

  if (error) throw error;

  return data as FollowCounts;
}

export async function followUser(userId: string) {
  const { error } = await supabase.from("follows").insert({ followed_id: userId });

  if (error && error.code !== "23505") throw error;
  if (!error) void sendSocialNotification("follow", [userId]).catch((notifyError) => console.warn(notifyError));
}

export async function unfollowUser(userId: string) {
  const { data } = await supabase.auth.getUser();
  const followerId = data.user?.id;

  if (!followerId) throw new Error(t("errors.usuarioNaoAutenticado"));

  const { error } = await supabase.from("follows").delete().eq("follower_id", followerId).eq("followed_id", userId);

  if (error) throw error;
}
