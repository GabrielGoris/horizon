import { supabase } from "../../lib/supabase";
import type { Profile, ProfileInput, ProfileSuggestion, UploadedAvatar } from "./types";
import { t } from "../../i18n/index.ts";

const PROFILE_SEARCH_LIMIT = 20;
const SUGGESTION_LIMIT = 12;
const UNIQUE_VIOLATION_CODE = "23505";
const AVATAR_BUCKET = "avatars";

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) throw new Error(t("errors.usuarioNaoAutenticado"));

  return data.user.id;
}

export function normalizeUsername(value: string) {
  return value.trim().replace(/^@/, "").toLowerCase();
}

export async function fetchMyProfile() {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  return (data as Profile | null) ?? null;
}

export async function saveMyProfile(input: ProfileInput) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("profiles")
    .upsert({
      user_id: userId,
      username: normalizeUsername(input.username),
      display_name: input.displayName.trim(),
      bio: input.bio.trim(),
      is_public: input.isPublic,
      ...(input.avatarUrl !== undefined ? { avatar_url: input.avatarUrl } : {}),
      updated_at: new Date().toISOString(),
    }, { onConflict: "user_id" })
    .select("*")
    .single();

  if (error?.code === UNIQUE_VIOLATION_CODE) throw new Error(t("errors.esseNomeDeUsuarioJa"));
  if (error) throw error;

  return data as Profile;
}

export async function fetchProfileByUsername(username: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", normalizeUsername(username))
    .maybeSingle();

  if (error) throw error;

  return (data as Profile | null) ?? null;
}

export async function fetchProfilesByIds(userIds: string[]) {
  if (userIds.length === 0) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .in("user_id", userIds);

  if (error) throw error;

  return (data ?? []) as Profile[];
}

export async function searchProfiles(query: string) {
  const term = query.trim().replace(/^@/, "").replace(/[,()%*]/g, "");

  if (term.length < 2) return [];

  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .neq("user_id", userId)
    .or(`username.ilike.%${term}%,display_name.ilike.%${term}%`)
    .order("username", { ascending: true })
    .limit(PROFILE_SEARCH_LIMIT);

  if (error) throw error;

  return (data ?? []) as Profile[];
}

export async function isUsernameAvailable(username: string) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase
    .from("profiles")
    .select("user_id")
    .eq("username", normalizeUsername(username))
    .maybeSingle();

  if (error) throw error;

  return !data || data.user_id === userId;
}

export async function uploadAvatar(image: Blob): Promise<UploadedAvatar> {
  const userId = await getCurrentUserId();
  const path = `${userId}/${Date.now()}.webp`;
  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, image, { cacheControl: "3600", contentType: "image/webp", upsert: false });

  if (error) throw error;

  const { data } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function removeAvatarsExcept(keepPath: string | null) {
  const userId = await getCurrentUserId();
  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).list(userId);

  if (error) throw error;

  const stalePaths = (data ?? [])
    .map((file) => `${userId}/${file.name}`)
    .filter((path) => path !== keepPath);

  if (stalePaths.length === 0) return;

  const { error: removeError } = await supabase.storage.from(AVATAR_BUCKET).remove(stalePaths);
  if (removeError) throw removeError;
}

export async function fetchFriendCount(userId: string) {
  const { data, error } = await supabase.rpc("get_friend_count", { p_user_id: userId });

  if (error) throw error;

  return Number(data ?? 0);
}

export async function fetchFriendSuggestions(limit = SUGGESTION_LIMIT) {
  const { data, error } = await supabase.rpc("get_friend_suggestions", { p_limit: limit });

  if (error) throw error;

  return (data ?? []) as ProfileSuggestion[];
}
