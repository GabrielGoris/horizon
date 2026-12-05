import { createHash, randomBytes } from "node:crypto";
import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../http.js";
import { readJsonBody, sendJson } from "../http.js";
import { normalizeTitle } from "../steam.js";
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
  category: string | null;
  cover: string | null;
  creator: string | null;
  description: string | null;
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

let igdbToken = "";
let igdbTokenExp = 0;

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

type IgdbLookup = {
  category: string | null;
  cover: string | null;
  description: string | null;
  developer: string | null;
  year: string | null;
};

type IgdbGameRow = {
  alternative_names?: { name?: string }[];
  cover?: { image_id?: string };
  first_release_date?: number;
  genres?: { name?: string }[];
  involved_companies?: { developer?: boolean; publisher?: boolean; company?: { name?: string } }[];
  name?: string;
  storyline?: string;
  summary?: string;
};

function pickBestIgdbRow(rows: IgdbGameRow[], title: string): IgdbGameRow | null {
  const norm = normalizeTitle(title);
  const tokens = norm.split(" ").filter(Boolean);

  return rows
    .map((row) => {
      const names = [row.name, ...(row.alternative_names?.map((a) => a.name) ?? [])]
        .filter((name): name is string => Boolean(name))
        .map(normalizeTitle);
      const exact = names.some((name) => name === norm);
      const tokenMatches = tokens.filter((token) => names.some((name) => name.includes(token))).length;
      const hasCover = row.cover?.image_id ? 1 : 0;

      return { row, score: (exact ? 1_000 : 0) + tokenMatches * 100 + hasCover * 10 };
    })
    .sort((a, b) => b.score - a.score)[0]?.row ?? null;
}

async function lookupIgdbMeta(title: string, auth: { clientId: string; token: string }): Promise<IgdbLookup | null> {
  const q = title.replace(/["\\]/g, " ").trim();
  if (!q) return null;
  try {
    const r = await fetch("https://api.igdb.com/v4/games", {
      method: "POST",
      headers: {
        "Client-ID": auth.clientId,
        Authorization: `Bearer ${auth.token}`,
        Accept: "application/json",
      },
      body: `search "${q}"; fields name,alternative_names.name,cover.image_id,first_release_date,summary,storyline,genres.name,involved_companies.company.name,involved_companies.developer,involved_companies.publisher; limit 5;`,
      signal: AbortSignal.timeout(10_000),
    });
    if (!r.ok) return null;
    const rows = await r.json() as IgdbGameRow[];
    if (!Array.isArray(rows) || !rows.length) return null;
    const best = pickBestIgdbRow(rows, title);
    if (!best) return null;
    const imageId = best.cover?.image_id;
    const developers = best.involved_companies
      ?.filter((c) => c.developer && c.company?.name)
      .map((c) => c.company!.name!)
      .slice(0, 2) ?? [];
    const publishers = best.involved_companies
      ?.filter((c) => c.publisher && c.company?.name)
      .map((c) => c.company!.name!)
      .slice(0, 2) ?? [];
    const dev = (developers.length ? developers : publishers).join(", ") || null;
    const category = best.genres
      ?.map((g) => g.name)
      .filter((name): name is string => Boolean(name))
      .slice(0, 3)
      .join(", ") || null;

    return {
      category,
      cover: imageId ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg` : null,
      description: best.summary?.trim() || best.storyline?.trim() || null,
      developer: dev,
      year: best.first_release_date ? String(new Date(best.first_release_date * 1000).getUTCFullYear()) : null,
    };
  } catch {
    return null;
  }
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

function needsApiEnrichment(game: CartuchoSyncGame, existing?: ExistingGame) {
  if (!existing) return true;
  const recomp = getRecompMetadata(game);
  return (
    !existing.cover || existing.cover === recomp.cover ||
    !existing.description || existing.description === recomp.description ||
    !existing.creator || existing.creator === recomp.developer ||
    !existing.release_year || existing.release_year === recomp.year ||
    !existing.category
  );
}

function toImportPayload(game: CartuchoSyncGame, userId: string, existing?: ExistingGame, igdb?: IgdbLookup) {
  const playMs = typeof game.playMs === "number" && Number.isFinite(game.playMs) ? Math.max(0, game.playMs) : 0;
  const addedAt = game.addedAt && Number.isFinite(game.addedAt)
    ? new Date(game.addedAt).toISOString().slice(0, 10)
    : new Date().toISOString().slice(0, 10);
  const recomp = getRecompMetadata(game);
  const cover = pickField(existing?.cover, igdb?.cover, recomp.cover);

  return {
    user_id: userId,
    title: game.title.trim(),
    type: "games",
    status: existing?.status ?? (playMs > 0 ? "in_progress" : "queue"),
    creator: pickField(existing?.creator, igdb?.developer, recomp.developer),
    director: null,
    category: existing?.category || igdb?.category || null,
    cover,
    backdrop: existing?.backdrop ?? igdb?.cover ?? null,
    release_year: pickField(existing?.release_year, igdb?.year, recomp.year),
    added_at: existing?.added_at ?? addedAt,
    meta: existing?.meta || game.platformName?.trim() || "Cartucho",
    description: pickField(existing?.description, igdb?.description, recomp.description),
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
    .select("id, title, status, creator, category, cover, backdrop, release_year, added_at, meta, description, source, external_id, hidden_at")
    .eq("user_id", userId)
    .eq("type", "games");

  if (existingError) throw existingError;

  const existingGames = (existingRows ?? []) as ExistingGame[];
  const existingByExternalId = new Map(
    existingGames
      .filter((g) => g.source === "cartucho" && g.external_id)
      .map((g) => [g.external_id as string, g]),
  );
  const existingByTitle = new Map(existingGames.map((g) => [normalizeTitle(g.title), g]));
  const linkedManually = new Map<string, ExistingGame>();
  const claimedManualIds = new Set<string>();

  for (const game of games) {
    if (existingByExternalId.has(game.id)) continue;
    const titleMatch = existingByTitle.get(normalizeTitle(game.title));
    if (!titleMatch || titleMatch.source || titleMatch.external_id || claimedManualIds.has(titleMatch.id)) continue;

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
    linkedManually.set(game.id, { ...titleMatch, source: "cartucho", external_id: game.id });
    claimedManualIds.add(titleMatch.id);
  }

  const discovered = games.filter((g) => !existingByExternalId.has(g.id) && !linkedManually.has(g.id));
  const activeGames = games.filter((g) => !existingByExternalId.get(g.id)?.hidden_at);

  const igdbMetaById = new Map<string, IgdbLookup>();
  const needIgdb = activeGames
    .filter((g) => !linkedManually.has(g.id) && needsApiEnrichment(g, existingByExternalId.get(g.id)))
    .slice(0, 25);

  if (needIgdb.length) {
    const auth = await getIgdbAuth();
    if (auth) {
      for (let i = 0; i < needIgdb.length; i += 4) {
        const batch = needIgdb.slice(i, i + 4);
        const results = await Promise.all(batch.map(async (g) => [g.id, await lookupIgdbMeta(g.title, auth)] as const));
        for (const [id, meta] of results) if (meta) igdbMetaById.set(id, meta);
      }
    }
  }

  const payload = activeGames
    .filter((g) => !linkedManually.has(g.id))
    .map((g) => toImportPayload(g, userId, existingByExternalId.get(g.id), igdbMetaById.get(g.id)));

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
  linkedManually.forEach((row, externalId) => mediaIdByExternalId.set(externalId, row.id));

  const completions = activeGames
    .filter((g) => typeof g.playMs === "number" && g.playMs > 0 && mediaIdByExternalId.has(g.id))
    .map((g) => ({
      media_item_id: mediaIdByExternalId.get(g.id)!,
      hours_played: Number(((g.playMs ?? 0) / 3_600_000).toFixed(2)),
    }));

  for (let i = 0; i < completions.length; i += 200) {
    const { error } = await adminClient
      .from("game_completions")
      .upsert(completions.slice(i, i + 200), { onConflict: "media_item_id" });
    if (error) throw error;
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
    linked: linkedManually.size,
    syncedAt,
    total: games.length,
    updated: activeGames.filter((g) => existingByExternalId.has(g.id)).length,
  };
}

export default async function handler(req: ApiRequest, res: ServerResponse) {
  console.log("[cartucho-library] request:", req.method, req.url);
  if (!req.method || !["GET", "POST", "DELETE"].includes(req.method)) {
    res.setHeader("Allow", "GET, POST, DELETE");
    sendJson(res, 405, { ok: false, message: "Método não permitido." });
    return;
  }

  const clients = getSupabaseServerClients();
  if (!clients) {
    sendJson(res, 500, { ok: false, message: "Integração com o Cartucho indisponível." });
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
        sendJson(res, 401, { ok: false, message: "Token do Cartucho inválido ou desconectado." });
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
        sendJson(res, 400, { ok: false, message: "Lista de jogos inválida." });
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
      sendJson(res, 401, { ok: false, message: "Sua sessão expirou. Entre novamente." });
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
      : "Não foi possível processar a integração com o Cartucho.";
    sendJson(res, 500, { ok: false, message: detail });
  }
}
