import { supabase } from "../../lib/supabase";
import type { MediaType } from "../../types";

export type HorizonRatingTarget = {
  releaseYear?: number | string | null;
  title: string;
  type: MediaType;
};

export type HorizonRating = {
  average: number;
  ratings: number;
};

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { expiresAt: number; value: Promise<HorizonRating | null> }>();

export function getHorizonRatingKey(target: HorizonRatingTarget) {
  return `${target.type}|${target.title.trim().toLowerCase()}|${String(target.releaseYear ?? "").slice(0, 4)}`;
}

async function requestHorizonRating(key: string, target: HorizonRatingTarget): Promise<HorizonRating | null> {
  const { data, error } = await supabase.rpc("get_horizon_ratings", {
    p_items: [{ id: key, title: target.title, type: target.type, year: String(target.releaseYear ?? "") }],
  });

  if (error) throw error;

  const row = ((data ?? []) as Array<{ average: number | string; item_id: string; ratings: number }>)[0];
  if (!row) return null;

  const average = Number(row.average);
  return Number.isFinite(average) && row.ratings > 0 ? { average, ratings: row.ratings } : null;
}

export function fetchHorizonRating(target: HorizonRatingTarget) {
  const key = getHorizonRatingKey(target);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  const value = requestHorizonRating(key, target).catch((error) => {
    console.warn(error);
    cache.delete(key);
    return null;
  });
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
  return value;
}

export function invalidateHorizonRating(target: HorizonRatingTarget) {
  cache.delete(getHorizonRatingKey(target));
}
