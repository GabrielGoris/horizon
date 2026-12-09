import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

const BUCKET = "media-assets";
const MAX_BYTES = 3 * 1024 * 1024;
const MIN_BYTES = 1_000;
const TIMEOUT_MS = 8_000;
const ALLOWED_HOSTS = [
  /(^|\.)books\.google\.com$/,
  /(^|\.)googleusercontent\.com$/,
  /(^|\.)openlibrary\.org$/,
  /(^|\.)archive\.org$/,
  /(^|\.)media-amazon\.com$/,
  /(^|\.)ssl-images-amazon\.com$/,
  /(^|\.)brasilapi\.com\.br$/,
];
const EXTENSIONS: Record<string, string> = {
  "image/avif": "avif",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type MediaRow = {
  backdrop: string | null;
  cover: string | null;
  id: string;
  type: string;
};

export function isStoredCover(url: string) {
  return url.includes("/storage/v1/object/public/");
}

export function getExternalBookCoverUrl(value: string | null | undefined) {
  if (!value || isStoredCover(value)) return null;

  try {
    const url = new URL(value.replace(/^http:\/\//i, "https://"));
    return url.protocol === "https:" && ALLOWED_HOSTS.some((host) => host.test(url.hostname)) ? url : null;
  } catch {
    return null;
  }
}

async function downloadImage(url: URL) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; Horizon/1.0)" }, signal: controller.signal });
    const contentType = (response.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!response.ok || !EXTENSIONS[contentType]) return null;

    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < MIN_BYTES || bytes.length > MAX_BYTES) return null;

    return { bytes, contentType };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function updateCatalogBookCover(client: SupabaseClient, source: string, cover: string) {
  try {
    const { data, error } = await client.from("catalog_books").select("source_id, data").eq("data->>cover", source).limit(10);
    if (error) return;

    for (const row of (data ?? []) as Array<{ data: Record<string, unknown>; source_id: string }>) {
      await client.from("catalog_books").update({ data: { ...row.data, backdrop: cover, cover } }).eq("source_id", row.source_id);
    }
  } catch (error) {
    console.warn("[book-covers] catálogo não atualizado", error);
  }
}

export async function persistBookCover(client: SupabaseClient, userId: string, mediaItemId: string) {
  const { data, error } = await client
    .from("media_items")
    .select("id, type, cover, backdrop")
    .eq("id", mediaItemId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;

  const item = data as MediaRow | null;
  if (!item || item.type !== "books" || !item.cover) return null;
  if (isStoredCover(item.cover)) return item.cover;

  const source = getExternalBookCoverUrl(item.cover);
  if (!source) return null;

  const image = await downloadImage(source);
  if (!image) return null;

  const path = `book-covers/${createHash("sha256").update(source.toString()).digest("hex").slice(0, 40)}.${EXTENSIONS[image.contentType]}`;
  const storage = client.storage.from(BUCKET);
  const { error: uploadError } = await storage.upload(path, image.bytes, { cacheControl: "31536000", contentType: image.contentType, upsert: true });
  if (uploadError) throw uploadError;

  const cover = storage.getPublicUrl(path).data.publicUrl;
  const { error: updateError } = await client
    .from("media_items")
    .update({ backdrop: !item.backdrop || item.backdrop === item.cover ? cover : item.backdrop, cover })
    .eq("id", item.id)
    .eq("user_id", userId);

  if (updateError) throw updateError;

  await updateCatalogBookCover(client, source.toString(), cover);

  return cover;
}
