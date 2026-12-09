import { supabase } from "../../lib/supabase";
import type { MediaType } from "../../types";
import type { DismissableMedia, MediaDismissal } from "./types";
import { fetchSimilarGames } from "../gameCatalogService";
import { fetchSimilarTitles } from "../movieCatalogService";
import { resolveTmdbTarget } from "../watchProvidersService";
import { getDismissalKey, splitGenres } from "./utils";

const DISMISSAL_COLUMNS = "id, media_type, item_key, title, genres, similar_keys";

export async function fetchDismissals(type: MediaType): Promise<MediaDismissal[]> {
  const { data, error } = await supabase
    .from("media_dismissals")
    .select(DISMISSAL_COLUMNS)
    .eq("media_type", type)
    .order("created_at", { ascending: false })
    .limit(500);

  if (error) throw error;

  return (data ?? []) as MediaDismissal[];
}

export async function fetchAllDismissals(): Promise<MediaDismissal[]> {
  const { data, error } = await supabase
    .from("media_dismissals")
    .select(`${DISMISSAL_COLUMNS}, created_at`)
    .order("created_at", { ascending: false })
    .limit(1000);

  if (error) throw error;

  return (data ?? []) as MediaDismissal[];
}

export async function createDismissal(media: DismissableMedia): Promise<MediaDismissal> {
  const { data, error } = await supabase
    .from("media_dismissals")
    .upsert({
      genres: splitGenres(media.category),
      item_key: getDismissalKey(media),
      media_type: media.type,
      title: media.title,
    }, { onConflict: "user_id,media_type,item_key" })
    .select(DISMISSAL_COLUMNS)
    .single();

  if (error) throw error;

  return data as MediaDismissal;
}

export async function deleteDismissal(id: string) {
  const { error } = await supabase.from("media_dismissals").delete().eq("id", id);

  if (error) throw error;
}

async function loadSimilarTitles(media: DismissableMedia) {
  if (media.type === "games") return fetchSimilarGames({ igdbId: media.igdbId, title: media.title });
  if (media.type === "books") return [];

  const target = media.tmdbTarget ?? await resolveTmdbTarget({
    mediaFormat: media.mediaFormat,
    releaseYear: String(media.releaseYear ?? ""),
    title: media.title,
    type: media.type,
  });

  return target ? fetchSimilarTitles(target.id, target.mediaType) : [];
}

export async function attachSimilarTitles(dismissal: MediaDismissal, media: DismissableMedia): Promise<MediaDismissal> {
  const similar = await loadSimilarTitles(media);
  const similarKeys = [...new Set(similar.map(getDismissalKey))].slice(0, 40);

  if (similarKeys.length === 0) return dismissal;

  const { data, error } = await supabase
    .from("media_dismissals")
    .update({ similar_keys: similarKeys })
    .eq("id", dismissal.id)
    .select(DISMISSAL_COLUMNS)
    .single();

  if (error) throw error;

  return data as MediaDismissal;
}
