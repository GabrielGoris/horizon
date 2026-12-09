import { supabase } from "../../lib/supabase";
import type { Review, ReviewEntry, ReviewInput } from "./types";
import { parseReviewVideo } from "./utils";
import { t } from "../../i18n/index.ts";

const REVIEW_COLUMNS = "id, user_id, media_item_id, body, has_spoiler, video_url, created_at, updated_at";
const PAGE_SIZE = 20;

async function fetchReviews(authorId: string | null, before?: string) {
  const { data, error } = await supabase.rpc("get_reviews", {
    p_author_id: authorId,
    p_before: before ?? null,
    p_limit: PAGE_SIZE,
  });

  if (error) throw error;

  return (data ?? []) as ReviewEntry[];
}

export const REVIEW_PAGE_SIZE = PAGE_SIZE;

export function fetchFeedReviews(before?: string) {
  return fetchReviews(null, before);
}

export function fetchProfileReviews(authorId: string, before?: string) {
  return fetchReviews(authorId, before);
}

export async function fetchMyReviewSignals(userId: string) {
  const { data, error } = await supabase
    .from("reviews")
    .select("media_item_id, body, video_url")
    .eq("user_id", userId);

  if (error) throw error;

  return new Map(((data ?? []) as Array<Pick<Review, "body" | "media_item_id" | "video_url">>).map((review) => [
    review.media_item_id,
    { hasVideo: Boolean(review.video_url), length: review.body.trim().length },
  ]));
}

export async function fetchMyReview(mediaItemId: string): Promise<Review | null> {
  const { data, error } = await supabase
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("media_item_id", mediaItemId)
    .maybeSingle();

  if (error) throw error;

  return data as Review | null;
}

export async function saveReview(input: ReviewInput): Promise<Review> {
  const body = input.body.trim();
  const videoUrl = input.videoUrl.trim();

  if (!body) throw new Error(t("errors.escrevaAlgumaCoisaNaReview"));
  if (videoUrl && !parseReviewVideo(videoUrl)) throw new Error(t("errors.useUmLinkDoYoutube"));

  const { data, error } = await supabase
    .from("reviews")
    .upsert({
      body,
      has_spoiler: input.hasSpoiler,
      media_item_id: input.mediaItemId,
      updated_at: new Date().toISOString(),
      video_url: videoUrl || null,
    }, { onConflict: "media_item_id" })
    .select(REVIEW_COLUMNS)
    .single();

  if (error) throw error;

  return data as Review;
}

export async function importReviews(rows: Array<{ body: string; date?: string; mediaItemId: string }>) {
  if (!rows.length) return 0;

  const { data, error } = await supabase
    .from("reviews")
    .upsert(rows.map((row) => {
      const date = row.date ? `${row.date}T12:00:00.000Z` : new Date().toISOString();
      return { body: row.body, created_at: date, has_spoiler: false, media_item_id: row.mediaItemId, updated_at: date, video_url: null };
    }), { ignoreDuplicates: true, onConflict: "media_item_id" })
    .select("id");

  if (error) throw error;

  return data?.length ?? 0;
}

export async function deleteReview(id: string) {
  const { error } = await supabase.from("reviews").delete().eq("id", id);

  if (error) throw error;
}
