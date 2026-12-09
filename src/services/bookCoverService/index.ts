import { supabase } from "../../lib/supabase";
import { requestCatalog } from "../catalogProxy";

const EXTERNAL_BOOK_COVER_HOSTS = /(^|\.)(books\.google\.com|googleusercontent\.com|openlibrary\.org|archive\.org|media-amazon\.com|ssl-images-amazon\.com|brasilapi\.com\.br)$/;

export function isExternalBookCover(value: string | null | undefined) {
  if (!value || value.includes("/storage/v1/object/public/")) return false;

  try {
    return EXTERNAL_BOOK_COVER_HOSTS.test(new URL(value).hostname);
  } catch {
    return false;
  }
}

export async function fetchBooksWithExternalCovers(userId: string) {
  const { data, error } = await supabase
    .from("media_items")
    .select("id, cover")
    .eq("user_id", userId)
    .eq("type", "books")
    .is("hidden_at", null)
    .not("cover", "is", null)
    .not("cover", "like", "%/storage/v1/object/public/%")
    .limit(200);

  if (error) throw error;

  return ((data ?? []) as Array<{ cover: string | null; id: string }>).filter((row) => isExternalBookCover(row.cover));
}

export async function persistBookCover(mediaItemId: string) {
  const result = await requestCatalog<{ cover?: string | null }>("book-cover", "persist", {
    body: JSON.stringify({ mediaItemId }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
    timeoutMs: 20_000,
  });

  return result.cover ?? null;
}
