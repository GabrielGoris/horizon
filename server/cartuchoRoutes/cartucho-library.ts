import { createHash, randomBytes } from "node:crypto";
import type { ServerResponse } from "node:http";
import {
  compactTitle,
  durationToHours,
  getTitleSearchVariants,
  isRecompDescription,
  pickIgdbMatch,
  secondsToHours,
  shouldRaisePlaytime,
} from "../cartuchoMetadata.js";
import { getHltbCampaignHoursByGames } from "../hltb.js";
import type { ApiRequest } from "../http.js";
import { getRequestLanguage, serverText } from "../i18n.js";
import { readJsonBody, sendJson } from "../http.js";
import { authenticateRequest, getSupabaseServerClients } from "../supabaseAdmin.js";

if (!process.env.VERCEL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Local environment may already be loaded.
  }
}

export type CartuchoSyncGame = {
  id: string;
  title: string;
  platformName?: string | null;
  coverUrl?: string | null;
  overview?: string | null;
  developer?: string | null;
  year?: number | null;
  playMs?: number;
  addedAt?: number;
};

type ExistingGame = {
  added_at: string | null;
  backdrop: string | null;
  campaign_hours: number | string | null;
  category: string | null;
  cover: string | null;
  creator: string | null;
  description: string | null;
  enrichment_checked_at: string | null;
  external_id: string | null;
  hidden_at: string | null;
  id: string;
  meta: string | null;
  release_year: string | null;
  source: string | null;
  status: "complete" | "dropped" | "in_progress" | "queue";
  title: string;
};

type CartuchoConnectionRow = {
  connected_at: string;
  device_name: string | null;
  game_count: number;
  last_synced_at: string | null;
  user_id: string;
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const IGDB_PER_SYNC = 15;
const HLTB_PER_SYNC = 6;
const RECHECK_MS = 7 * 24 * 3600_000;

let igdbToken = "";
let igdbTokenExp = 0;
let igdbLastCall = 0;

async function getIgdbAuth(): Promise<{ clientId: string; token: string } | null> {
  const clientId = (process.env.IGDB_CLIENT_ID || process.env.VITE_IGDB_CLIENT_ID || "").trim();
  const clientSecret = (process.env.IGDB_CLIENT_SECRET || process.env.VITE_IGDB_CLIENT_SECRET || "").trim();
  if (!clientId || !clientSecret) return null;
  if (igdbToken && Date.now() < igdbTokenExp) return { clientId, token: igdbToken };
  try {
    const r = await fetch("https://id.twitch.tv/oauth2/token", {
      method: "POST",
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: "client_credentials" }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return null;
    const data = await r.json() as { access_token?: string; expires_in?: number };
    if (!data.access_token) return null;
    igdbToken = data.access_token;
    igdbTokenExp = Date.now() + Math.max(0, (data.expires_in ?? 3600) - 60) * 1000;
    return { clientId, token: igdbToken };
  } catch {
    return null;
  }
}

async function igdbRequest<T>(endpoint: string, body: string, auth: { clientId: string; token: string }): Promise<T | null> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const wait = igdbLastCall + 280 - Date.now();
    if (wait > 0) await sleep(wait);
    igdbLastCall = Date.now();
    try {
      const r = await fetch(`https://api.igdb.com/v4/${endpoint}`, {
        method: "POST",
        headers: { "Client-ID": auth.clientId, Authorization: `Bearer ${auth.token}`, Accept: "application/json" },
        body,
        signal: AbortSignal.timeout(10_000),
      });
      if (r.ok) return await r.json() as T;
      if (r.status !== 429 && r.status < 500) return null;
    } catch {
      if (attempt === 2) return null;
    }
    await sleep(700 * (attempt + 1));
  }
  return null;
}

type IgdbLookup = {
  backdrop: string | null;
  campaignHours: number | null;
  category: string | null;
  cover: string | null;
  description: string | null;
  developer: string | null;
  year: string | null;
};

type IgdbGameRow = {
  alternative_names?: { name?: string }[];
  artworks?: { image_id?: string }[];
  cover?: { image_id?: string };
  first_release_date?: number;
  genres?: { name?: string }[];
  id?: number;
  involved_companies?: { developer?: boolean; publisher?: boolean; company?: { name?: string } }[];
  name?: string;
  screenshots?: { image_id?: string }[];
  storyline?: string;
  summary?: string;
};

const IGDB_FIELDS = "fields id,name,alternative_names.name,cover.image_id,artworks.image_id,screenshots.image_id,first_release_date,summary,storyline,genres.name,involved_companies.company.name,involved_companies.developer,involved_companies.publisher";

async function findIgdbGame(title: string, auth: { clientId: string; token: string }): Promise<IgdbGameRow | null> {
  for (const variant of getTitleSearchVariants(title)) {
    const q = variant.replace(/["\\]/g, " ").trim();
    const rows = await igdbRequest<IgdbGameRow[]>("games", `search "${q}"; ${IGDB_FIELDS}; limit 10;`, auth);
    const match = Array.isArray(rows) ? pickIgdbMatch(rows, title) ?? pickIgdbMatch(rows, variant) : null;
    if (match) return match;
  }
  return null;
}

function toIgdbLookup(best: IgdbGameRow): IgdbLookup {
  const image = (size: string, id?: string) => (id ? `https://images.igdb.com/igdb/image/upload/${size}/${id}.jpg` : null);
  const developers = best.involved_companies
    ?.filter((c) => c.developer && c.company?.name)
    .map((c) => c.company!.name!)
    .slice(0, 2) ?? [];
  const publishers = best.involved_companies
    ?.filter((c) => c.publisher && c.company?.name)
    .map((c) => c.company!.name!)
    .slice(0, 2) ?? [];
  const category = best.genres
    ?.map((g) => g.name)
    .filter((name): name is string => Boolean(name))
    .slice(0, 3)
    .join(", ") || null;
  const art = best.artworks?.find((a) => a.image_id)?.image_id ?? best.screenshots?.find((s) => s.image_id)?.image_id;

  return {
    backdrop: image("t_1080p", art),
    campaignHours: null,
    category,
    cover: image("t_cover_big", best.cover?.image_id),
    description: best.summary?.trim() || best.storyline?.trim() || null,
    developer: (developers.length ? developers : publishers).join(", ") || null,
    year: best.first_release_date ? String(new Date(best.first_release_date * 1000).getUTCFullYear()) : null,
  };
}

async function lookupIgdbMetaForGames(games: CartuchoSyncGame[]): Promise<Map<string, IgdbLookup>> {
  const result = new Map<string, IgdbLookup>();
  if (!games.length) return result;
  const auth = await getIgdbAuth();
  if (!auth) return result;

  const igdbIdByGame = new Map<string, number>();
  for (const game of games) {
    const best = await findIgdbGame(game.title, auth);
    if (!best) continue;
    result.set(game.id, toIgdbLookup(best));
    if (best.id) igdbIdByGame.set(game.id, best.id);
  }

  const ids = [...new Set(igdbIdByGame.values())];
  if (ids.length) {
    const times = await igdbRequest<{ game_id?: number; hastily?: number; normally?: number }[]>(
      "game_time_to_beats",
      `fields game_id,hastily,normally; where game_id = (${ids.join(",")}); limit ${ids.length};`,
      auth,
    );
    const byId = new Map((times ?? []).map((t) => [t.game_id, t]));
    igdbIdByGame.forEach((igdbId, gameId) => {
      const t = byId.get(igdbId);
      const hours = secondsToHours(t?.normally || t?.hastily);
      const meta = result.get(gameId);
      if (meta && hours) meta.campaignHours = hours;
    });
  }

  return result;
}

async function lookupHltbHours(games: { id: string; title: string; year: string | null }[]) {
  const result = new Map<string, number>();
  if (!games.length) return result;
  const found = await getHltbCampaignHoursByGames(games.map((g, index) => ({ appId: index, title: g.title, releaseYear: g.year })))
    .catch(() => new Map<number, string>());
  found.forEach((duration, index) => {
    const hours = durationToHours(duration);
    const game = games[index];
    if (game && hours) result.set(game.id, hours);
  });
  return result;
}

function getBearerToken(req: ApiRequest): string | null {
  const raw = req.headers.authorization;
  const header = Array.isArray(raw) ? raw[0] : raw;
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}

function getSafeImageUrl(url: string | null | undefined): string | null {
  if (!url || typeof url !== "string") return null;
  return /^https?:\/\//i.test(url) ? url : null;
}

function pickField(
  existingVal: string | null | undefined,
  igdbVal: string | null | undefined,
  recompVal: string | null | undefined,
): string | null {
  if (existingVal && existingVal !== recompVal) return existingVal;
  return igdbVal || existingVal || recompVal || null;
}

function getRecompMetadata(game: CartuchoSyncGame) {
  return {
    cover: getSafeImageUrl(game.coverUrl),
    description: game.overview?.trim() || null,
    developer: game.developer?.trim() || null,
    year: game.year ? String(game.year) : null,
  };
}

function keptDescription(game: CartuchoSyncGame, existing?: ExistingGame) {
  const text = existing?.description?.trim();
  if (!text || isRecompDescription(text)) return null;
  if (text === getRecompMetadata(game).description) return null;
  return text;
}

function hasCampaignHours(existing?: ExistingGame) {
  const v = existing?.campaign_hours;
  return v !== null && v !== undefined && String(v).trim() !== "";
}

function backdropIsCover(existing?: ExistingGame) {
  return !existing?.backdrop || existing.backdrop === existing.cover || existing.backdrop.includes("/t_cover_big/");
}

function needsApiEnrichment(game: CartuchoSyncGame, existing?: ExistingGame) {
  if (!existing) return true;
  const checkedAt = existing.enrichment_checked_at ? Date.parse(existing.enrichment_checked_at) : 0;
  if (checkedAt && Date.now() - checkedAt < RECHECK_MS) return false;
  const recomp = getRecompMetadata(game);
  return (
    !existing.cover || existing.cover === recomp.cover ||
    !keptDescription(game, existing) ||
    !existing.creator || existing.creator === recomp.developer ||
    !existing.release_year || existing.release_year === recomp.year ||
    !existing.category ||
    !hasCampaignHours(existing) ||
    backdropIsCover(existing)
  );
}

function toImportPayload(
  game: CartuchoSyncGame,
  userId: string,
  existing: ExistingGame | undefined,
  igdb: IgdbLookup | undefined,
  hltbHours: number | undefined,
  checkedAt: string | null,
) {
  const playMs = typeof game.playMs === "number" && Number.isFinite(game.playMs) ? Math.max(0, game.playMs) : 0;
  const addedAt = game.addedAt && Number.isFinite(game.addedAt)
    ? new Date(game.addedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const recomp = getRecompMetadata(game);
  const cover = pickField(existing?.cover, igdb?.cover, recomp.cover);
  const backdrop = !backdropIsCover(existing) ? existing!.backdrop : igdb?.backdrop ?? existing?.backdrop ?? igdb?.cover ?? null;

  return {
    user_id: userId,
    title: game.title.trim(),
    type: "games",
    status: existing?.status ?? (playMs > 0 ? "in_progress" : "queue"),
    creator: pickField(existing?.creator, igdb?.developer, recomp.developer),
    director: null,
    category: existing?.category || igdb?.category || null,
    cover,
    backdrop,
    release_year: pickField(existing?.release_year, igdb?.year, recomp.year),
    campaign_hours: hasCampaignHours(existing) ? existing!.campaign_hours : igdb?.campaignHours ?? hltbHours ?? null,
    added_at: existing?.added_at ?? addedAt,
    meta: existing?.meta || game.platformName?.trim() || "Cartucho",
    description: keptDescription(game, existing) || igdb?.description || null,
    enrichment_checked_at: checkedAt ?? existing?.enrichment_checked_at ?? null,
    source: "cartucho",
    external_id: game.id,
  };
}

async function synchronizeCartuchoLibrary(
  userId: string,
  gamesInput: CartuchoSyncGame[],
  deviceName: string | null,
  adminClient: NonNullable<ReturnType<typeof getSupabaseServerClients>>["adminClient"],
) {
  const games = gamesInput.filter((g) => g && typeof g.id === "string" && g.id.trim() && typeof g.title === "string" && g.title.trim());

  const { data: existingRows, error: existingError } = await adminClient
    .from("media_items")
    .select("id, title, status, creator, category, cover, backdrop, release_year, campaign_hours, added_at, meta, description, source, external_id, enrichment_checked_at, hidden_at")
    .eq("user_id", userId)
    .eq("type", "games");

  if (existingError) throw existingError;

  const existingGames = (existingRows ?? []) as ExistingGame[];
  const existingByExternalId = new Map(
    existingGames
      .filter((g) => g.source === "cartucho" && g.external_id)
      .map((g) => [g.external_id as string, g]),
  );
  const otherByTitle = new Map<string, ExistingGame>();
  for (const g of existingGames) {
    if (g.source === "cartucho") continue;
    const key = compactTitle(g.title);
    if (key && !otherByTitle.has(key)) otherByTitle.set(key, g);
  }

  const linkedToExisting = new Map<string, ExistingGame>();
  const duplicatesToRemove: string[] = [];

  for (const game of games) {
    const titleMatch = otherByTitle.get(compactTitle(game.title));
    if (!titleMatch || [...linkedToExisting.values()].some((row) => row.id === titleMatch.id)) continue;
    const ownRow = existingByExternalId.get(game.id);

    if (!titleMatch.source && !titleMatch.external_id && !ownRow) {
      const { error } = await adminClient
        .from("media_items")
        .update({
          source: "cartucho",
          external_id: game.id,
          cover: titleMatch.cover || getSafeImageUrl(game.coverUrl),
          meta: titleMatch.meta || game.platformName?.trim() || "Cartucho",
        })
        .eq("id", titleMatch.id)
        .eq("user_id", userId);
      if (error) throw error;
    } else if (ownRow) {
      if (ownRow.status === "complete" || ownRow.status === "dropped") continue;
      duplicatesToRemove.push(ownRow.id);
    }

    linkedToExisting.set(game.id, titleMatch);
  }

  const discovered = games.filter((g) => !existingByExternalId.has(g.id) && !linkedToExisting.has(g.id));
  const activeGames = games.filter((g) => !existingByExternalId.get(g.id)?.hidden_at);
  const toImport = activeGames.filter((g) => !linkedToExisting.has(g.id));

  const needIgdb = toImport
    .filter((g) => needsApiEnrichment(g, existingByExternalId.get(g.id)))
    .slice(0, IGDB_PER_SYNC);
  const igdbMetaById = await lookupIgdbMetaForGames(needIgdb);
  const needHltb = needIgdb
    .filter((g) => !hasCampaignHours(existingByExternalId.get(g.id)) && !igdbMetaById.get(g.id)?.campaignHours)
    .slice(0, HLTB_PER_SYNC)
    .map((g) => ({ id: g.id, title: g.title, year: igdbMetaById.get(g.id)?.year ?? (g.year ? String(g.year) : null) }));
  const hltbById = await lookupHltbHours(needHltb);
  const checkedNow = new Date().toISOString();
  const checkedIds = new Set(needIgdb.map((g) => g.id));

  const payload = toImport.map((g) => toImportPayload(
    g,
    userId,
    existingByExternalId.get(g.id),
    igdbMetaById.get(g.id),
    hltbById.get(g.id),
    checkedIds.has(g.id) ? checkedNow : null,
  ));

  const importedRows: { id: string; external_id: string }[] = [];
  for (let i = 0; i < payload.length; i += 200) {
    const { data, error } = await adminClient
      .from("media_items")
      .upsert(payload.slice(i, i + 200), { onConflict: "user_id,source,external_id" })
      .select("id, external_id");
    if (error) throw error;
    importedRows.push(...(data as { id: string; external_id: string }[]));
  }

  const mediaIdByExternalId = new Map(importedRows.map((r) => [r.external_id, r.id]));
  linkedToExisting.forEach((row, externalId) => mediaIdByExternalId.set(externalId, row.id));

  const playedHours = new Map<string, number>();
  for (const g of activeGames) {
    const mediaId = mediaIdByExternalId.get(g.id);
    const hours = Number(((g.playMs ?? 0) / 3_600_000).toFixed(2));
    if (mediaId && hours > 0) playedHours.set(mediaId, Math.max(hours, playedHours.get(mediaId) ?? 0));
  }

  const currentHours = new Map<string, number>();
  const mediaIds = [...playedHours.keys()];
  for (let i = 0; i < mediaIds.length; i += 200) {
    const { data, error } = await adminClient
      .from("game_completions")
      .select("media_item_id, hours_played")
      .in("media_item_id", mediaIds.slice(i, i + 200));
    if (error) throw error;
    for (const row of (data ?? []) as { media_item_id: string; hours_played: number | string | null }[]) {
      currentHours.set(row.media_item_id, Number(row.hours_played) || 0);
    }
  }

  const completions = [...playedHours]
    .filter(([mediaId, hours]) => shouldRaisePlaytime(currentHours.get(mediaId), hours))
    .map(([mediaId, hours]) => ({ media_item_id: mediaId, hours_played: hours }));

  for (let i = 0; i < completions.length; i += 200) {
    const { error } = await adminClient
      .from("game_completions")
      .upsert(completions.slice(i, i + 200), { onConflict: "media_item_id" });
    if (error) throw error;
  }

  if (duplicatesToRemove.length) {
    await adminClient.from("game_completions").delete().in("media_item_id", duplicatesToRemove);
    const { error } = await adminClient
      .from("media_items")
      .delete()
      .in("id", duplicatesToRemove)
      .eq("user_id", userId)
      .eq("source", "cartucho");
    if (error) {
      console.warn("[cartucho-library] Could not remove duplicates, hiding them instead:", error);
      await adminClient
        .from("media_items")
        .update({ hidden_at: new Date().toISOString() })
        .in("id", duplicatesToRemove)
        .eq("user_id", userId)
        .eq("source", "cartucho");
    }
  }

  const syncedAt = new Date().toISOString();
  const { error: connErr } = await adminClient
    .from("cartucho_connections")
    .update({
      last_synced_at: syncedAt,
      game_count: games.length,
      ...(deviceName ? { device_name: deviceName } : {}),
    })
    .eq("user_id", userId);
  if (connErr) throw connErr;

  return {
    added: discovered.length,
    linked: linkedToExisting.size,
    syncedAt,
    total: games.length,
    updated: activeGames.filter((g) => existingByExternalId.has(g.id)).length,
  };
}

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const language = getRequestLanguage(req);
  console.log("[cartucho-library] request:", req.method, req.url);
  if (!req.method || !["GET", "POST", "DELETE"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, DELETE");
    sendJson(res, 405, { ok: false, message: serverText(language, "methodNotAllowed") });
    return;
  }

  const clients = getSupabaseServerClients();
  if (!clients) {
    sendJson(res, 500, { ok: false, message: serverText(language, "cartuchoUnavailable") });
    return;
  }

  try {
    const bearer = getBearerToken(req);
    const isCartuchoToken = Boolean(bearer && bearer.startsWith("crt_"));

    if (isCartuchoToken && bearer) {
      const { data: conn, error: connErr } = await clients.adminClient
        .from("cartucho_connections")
        .select("user_id, device_name, connected_at, last_synced_at, game_count")
        .eq("token_hash", hashToken(bearer))
        .maybeSingle();

      if (connErr) throw connErr;
      if (!conn) {
        sendJson(res, 401, { ok: false, message: serverText(language, "cartuchoInvalidToken") });
        return;
      }

      const connection = conn as CartuchoConnectionRow;
      if (req.method === "GET") {
        sendJson(res, 200, { ok: true, connected: true, deviceName: connection.device_name, lastSyncedAt: connection.last_synced_at });
        return;
      }
      if (req.method === "DELETE") {
        const { error } = await clients.adminClient.from("cartucho_connections").delete().eq("user_id", connection.user_id);
        if (error) throw error;
        sendJson(res, 200, { ok: true });
        return;
      }

      const body = await readJsonBody<{ games?: CartuchoSyncGame[]; deviceName?: string }>(req);
      const games = Array.isArray(body?.games) ? body.games : null;
      if (!games) {
        sendJson(res, 400, { ok: false, message: serverText(language, "cartuchoInvalidList") });
        return;
      }

      const deviceName = typeof body?.deviceName === "string" && body.deviceName.trim() ? body.deviceName.trim().slice(0, 80) : null;
      const result = await synchronizeCartuchoLibrary(connection.user_id, games, deviceName, clients.adminClient);
      sendJson(res, 200, { ok: true, result });
      return;
    }

    // Authenticated Horizon web/app user
    const user = await authenticateRequest(req, clients);
    if (!user) {
      sendJson(res, 401, { ok: false, message: serverText(language, "sessionExpired") });
      return;
    }

    if (req.method === "DELETE") {
      const { error } = await clients.adminClient.from("cartucho_connections").delete().eq("user_id", user.id);
      if (error) throw error;
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "GET") {
      const { data, error } = await clients.adminClient
        .from("cartucho_connections")
        .select("device_name, connected_at, last_synced_at, game_count")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      sendJson(res, 200, { ok: true, connection: data ?? null });
      return;
    }

    // POST from Horizon UI -> generate new connection token + deep link
    const token = `crt_${randomBytes(24).toString("hex")}`;
    const { error } = await clients.adminClient
      .from("cartucho_connections")
      .upsert({
        user_id: user.id,
        token_hash: hashToken(token),
        connected_at: new Date().toISOString(),
        last_synced_at: null,
        game_count: 0,
      }, { onConflict: "user_id" });

    if (error) throw error;
    sendJson(res, 200, { ok: true, token, deepLink: `cartucho://horizon?token=${token}` });
  } catch (error) {
    console.error("[cartucho-library] Request failed:", error);
    const detail = error && typeof error === "object" && "code" in error && (error as { code?: string }).code === "PGRST205"
      ? "A tabela cartucho_connections ainda não existe no Supabase. Rode a migração SQL primeiro."
      : serverText(language, "cartuchoFailed");
    sendJson(res, 500, { ok: false, message: detail });
  }
}
