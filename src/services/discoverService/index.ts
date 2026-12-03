import { supabase } from "../../lib/supabase";
import type { MediaType } from "../../types";
import { fetchPopularGames } from "../gameCatalogService";
import { normalizeMediaItem } from "../mediaService";
import { fetchPopularAnimes, fetchTrendingMovies } from "../movieCatalogService";
import { fetchProfilesByIds } from "../profileService";
import type { QuickAddTarget } from "../../hooks/useQuickAdd/types";
import type { FriendsPopularMedia, FriendsPopularRow } from "./types";

export async function fetchFriendsPopularMedia(type: MediaType, limit = 20): Promise<FriendsPopularMedia[]> {
  const { data, error } = await supabase.rpc("get_friends_popular_media", { p_limit: limit, p_type: type });

  if (error) throw error;

  const rows = (data ?? []) as FriendsPopularRow[];
  const profiles = new Map((await fetchProfilesByIds([...new Set(rows.flatMap((row) => row.friend_ids))])).map((profile) => [profile.user_id, profile]));

  return rows.map((row) => ({
    friendCount: row.friend_count,
    friends: row.friend_ids.flatMap((id) => profiles.get(id) ?? []),
    item: normalizeMediaItem(row.item),
  }));
}

export async function fetchTrending(type: MediaType, page = 1): Promise<QuickAddTarget[]> {
  if (type === "movies") return (await fetchTrendingMovies(page)).map((result) => ({ kind: "movie", result }));
  if (type === "animes") return (await fetchPopularAnimes(page)).map((result) => ({ kind: "movie", result }));
  if (type === "games") return (await fetchPopularGames(page)).map((result) => ({ kind: "game", result }));

  return [];
}
