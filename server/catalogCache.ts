import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogCacheService } from "./catalogCacheRules.js";

const MAX_PAYLOAD_BYTES = 512_000;
const PRUNE_PROBABILITY = 0.02;

export type CachedCatalogResponse = {
  contentType: string;
  payload: string;
};

export function getCatalogCacheKey(service: CatalogCacheService, method: string, endpoint: string, body: string) {
  return createHash("sha256").update(`${service}|${method}|${endpoint}|${body}`).digest("hex");
}

export async function readCatalogCache(client: SupabaseClient, key: string): Promise<CachedCatalogResponse | null> {
  try {
    const { data, error } = await client
      .from("catalog_cache")
      .select("payload, content_type, expires_at, hits")
      .eq("key", key)
      .maybeSingle();

    if (error || !data || new Date(data.expires_at).getTime() <= Date.now()) return null;

    void client.from("catalog_cache").update({ hits: (data.hits ?? 0) + 1 }).eq("key", key).then(() => undefined, () => undefined);

    return { contentType: data.content_type, payload: data.payload };
  } catch (error) {
    console.warn("[catalog-cache] leitura falhou", error);
    return null;
  }
}

export async function writeCatalogCache(
  client: SupabaseClient,
  entry: { contentType: string; endpoint: string; key: string; payload: string; service: CatalogCacheService; ttlSeconds: number },
) {
  if (Buffer.byteLength(entry.payload) > MAX_PAYLOAD_BYTES || !/json/i.test(entry.contentType)) return;

  try {
    const now = Date.now();
    const { error } = await client.from("catalog_cache").upsert({
      content_type: entry.contentType,
      endpoint: entry.endpoint.slice(0, 2000),
      expires_at: new Date(now + entry.ttlSeconds * 1000).toISOString(),
      fetched_at: new Date(now).toISOString(),
      hits: 0,
      key: entry.key,
      payload: entry.payload,
      service: entry.service,
    });

    if (error) console.warn("[catalog-cache] escrita falhou", error.message);

    if (Math.random() < PRUNE_PROBABILITY) {
      await client.from("catalog_cache").delete().lt("expires_at", new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString());
    }
  } catch (error) {
    console.warn("[catalog-cache] escrita falhou", error);
  }
}
