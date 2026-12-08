import { supabase } from "../../lib/supabase";
import { requestCatalog, requestCatalogText } from "../catalogProxy";
import { loadAniListEntries, prepareImport, resolveImportEntries, runImport } from "../importService";
import type { ImportEntry, ImportResult, ResolvedImportEntry } from "../importService";
import { parseGoodreadsRss, parseLetterboxdRss, parseMalListRows } from "../importService/parsers/feeds";
import type { MalListRow } from "../importService/parsers/feeds";
import type { SyncConnection, SyncSource } from "./types";
import { t } from "../../i18n/index.ts";

const MAL_PAGE_SIZE = 300;
const MAL_MAX_PAGES = 8;
const COLUMNS = "source, account, last_synced_at, last_status, last_error, last_added, last_updated";

const noProgress = () => undefined;

async function getUserId() {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) throw new Error(t("errors.usuarioNaoAutenticado"));
  return userId;
}

export async function fetchSyncConnections() {
  const { data, error } = await supabase.from("library_sync_sources").select(COLUMNS).order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as SyncConnection[];
}

export async function saveSyncConnection(source: SyncSource, account: string) {
  const userId = await getUserId();
  const { data, error } = await supabase
    .from("library_sync_sources")
    .upsert({ account, last_error: null, last_status: null, last_synced_at: null, source, user_id: userId }, { onConflict: "user_id,source" })
    .select(COLUMNS)
    .single();

  if (error) throw error;
  return data as SyncConnection;
}

export async function removeSyncConnection(source: SyncSource) {
  const { error } = await supabase.from("library_sync_sources").delete().eq("source", source);
  if (error) throw error;
}

async function recordSync(source: SyncSource, values: Partial<SyncConnection>) {
  const { data, error } = await supabase
    .from("library_sync_sources")
    .update({ ...values, last_synced_at: new Date().toISOString() })
    .eq("source", source)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw error;
  return data as SyncConnection | null;
}

async function fetchMalList(account: string, kind: "anime" | "manga") {
  const entries: ImportEntry[] = [];

  for (let page = 0; page < MAL_MAX_PAGES; page += 1) {
    const rows = await requestCatalog<MalListRow[]>("myanimelist", `${kind}list/${account}/load.json`, {
      searchParams: new URLSearchParams({ offset: String(page * MAL_PAGE_SIZE), status: "7" }),
    });
    entries.push(...parseMalListRows(Array.isArray(rows) ? rows : [], kind));
    if (!Array.isArray(rows) || rows.length < MAL_PAGE_SIZE) break;
  }

  return entries;
}

async function loadEntries(source: SyncSource, account: string): Promise<ResolvedImportEntry[]> {
  if (source === "anilist") return loadAniListEntries(account);

  if (source === "letterboxd") {
    const xml = await requestCatalogText("letterboxd", `${account}/rss/`);
    return resolveImportEntries("letterboxd", parseLetterboxdRss(xml), noProgress);
  }

  if (source === "goodreads") {
    const xml = await requestCatalogText("goodreads", `review/list_rss/${account}`, { searchParams: new URLSearchParams({ shelf: "#ALL#" }) });
    return resolveImportEntries("goodreads", parseGoodreadsRss(xml), noProgress);
  }

  const entries = [...await fetchMalList(account, "anime"), ...await fetchMalList(account, "manga")];
  return resolveImportEntries("myanimelist", entries, noProgress);
}

export async function runSourceSync(connection: SyncConnection): Promise<{ connection: SyncConnection | null; result: ImportResult | null }> {
  try {
    const entries = await loadEntries(connection.source, connection.account);
    const plan = await prepareImport(entries);
    const result = plan.creates.length || plan.updates.length
      ? await runImport(plan, noProgress)
      : { created: 0, failed: [], updated: 0 };
    const saved = await recordSync(connection.source, { last_added: result.created, last_error: null, last_status: "ok", last_updated: result.updated });
    return { connection: saved, result };
  } catch (error) {
    console.warn(`Sincronização com ${connection.source} falhou.`, error);
    const message = error instanceof Error ? error.message : t("errors.naoFoiPossivelSincronizar");
    const saved = await recordSync(connection.source, { last_added: 0, last_error: message.slice(0, 300), last_status: "error", last_updated: 0 }).catch(() => null);
    return { connection: saved, result: null };
  }
}

export { isSyncDue, normalizeSyncAccount, SYNC_INTERVAL_MS } from "./utils";
export type { SyncConnection, SyncSource } from "./types";
