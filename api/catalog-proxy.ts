import type { IncomingMessage, ServerResponse } from "node:http";
import { HowLongToBeatService, SearchModifier } from "howlongtobeat-ts";
import { persistBookCover } from "../server/bookCovers.js";
import { ingestCatalogBooks } from "../server/catalogBooks.js";
import { getCatalogCacheKey, readCatalogCache, writeCatalogCache } from "../server/catalogCache.js";
import { getCatalogCacheTtlSeconds, trimCatalogPayload } from "../server/catalogCacheRules.js";
import { ingestCatalogWorks } from "../server/catalogIngest.js";
import { getRequestLanguage, serverText } from "../server/i18n.js";
import { authenticateRequest, getSupabaseServerClients } from "../server/supabaseAdmin.js";

function loadLocalEnvironment() {
  try {
    process.loadEnvFile(".env.local");
    return true;
  } catch {
    return false;
  }
}

if (!process.env.VERCEL) loadLocalEnvironment();

type ApiRequest = IncomingMessage & {
  body?: unknown;
};
type ApiResponse = ServerResponse;
type CatalogProxyService = "books" | "brasil-api" | "goodreads" | "google-books" | "hltb" | "igdb" | "itunes" | "letterboxd" | "myanimelist" | "steam" | "streaming-availability" | "tmdb" | "youtube";

type TwitchTokenResponse = {
  access_token: string;
  expires_in: number;
};

type ProxyFetchResult = {
  response: Response | null;
  error: string;
  statusCode: number;
};

const upstreamTimeoutMs = 8_000;
const maxRequestBodyBytes = 32_000;
const rateLimitWindowMs = 60_000;
const rateLimitMaxRequests = 60;
const hltbService = new HowLongToBeatService({
  minSimilarity: 0.45,
  retries: 0,
  timeout: upstreamTimeoutMs,
});

let igdbAccessToken = "";
let igdbTokenExpiresAt = 0;
let igdbTokenPromise: Promise<string> | null = null;
let nextBooksRequestAt = 0;
let booksSchedule: Promise<void> = Promise.resolve();

const proxyRateLimits = new Map<string, { count: number; resetAt: number }>();

function getEnvValue(...names: string[]) {
  return names.map((name) => process.env[name]).find(Boolean) ?? "";
}

function sendJson(res: ApiResponse, statusCode: number, body: unknown) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function setCorsHeaders(res: ApiResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
}

async function readRequestBody(req: ApiRequest) {
  if (typeof req.body === "string") return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString("utf8");
  if (req.body !== undefined && req.body !== null) return String(req.body);

  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;

    if (size > maxRequestBodyBytes) {
      throw new Error("Query do catálogo excede o limite permitido.");
    }

    chunks.push(buffer);
  }

  return Buffer.concat(chunks).toString("utf8");
}

async function pipeFetchResponse(res: ApiResponse, response: Response, cacheable: boolean) {
  res.statusCode = response.status;

  const contentType = response.headers.get("content-type");
  const retryAfter = response.headers.get("retry-after");

  if (contentType) res.setHeader("Content-Type", contentType);
  if (retryAfter) res.setHeader("Retry-After", retryAfter);

  res.setHeader(
    "Cache-Control",
    response.ok && cacheable
      ? "public, s-maxage=300, stale-while-revalidate=3600"
      : "no-store"
  );
  res.end(Buffer.from(await response.arrayBuffer()));
}

function isCatalogProxyService(value: string | null): value is CatalogProxyService {
  return value === "books" || value === "brasil-api" || value === "goodreads" || value === "letterboxd" || value === "myanimelist" || value === "google-books" || value === "hltb" || value === "igdb" || value === "itunes" || value === "steam" || value === "streaming-availability" || value === "tmdb" || value === "youtube";
}

function getRequestParams(req: ApiRequest) {
  const url = new URL(req.url ?? "", "https://horizon.local");
  const service = url.searchParams.get("service");
  const endpoint = url.searchParams.get("endpoint") ?? "";

  return { service, endpoint };
}

function getEndpointPath(endpoint: string) {
  return endpoint.split(/[?#]/)[0] ?? "";
}

function isAllowedEndpoint(service: CatalogProxyService, endpoint: string) {
  const path = getEndpointPath(endpoint);

  if (service === "igdb") {
    return ["games", "search", "game_time_to_beats", "multiquery"].includes(path);
  }

  if (service === "steam") {
    return path === "api/storesearch/" || path === "api/appdetails";
  }

  if (service === "hltb") {
    return path === "search";
  }

  if (service === "itunes") {
    return path === "search";
  }

  if (service === "streaming-availability") {
    return /^shows\/(movie|tv)\/\d+$/.test(path);
  }

  if (service === "tmdb") {
    return ["genre/movie/list", "genre/tv/list", "search/multi"].includes(path)
      || /^(movie|tv)\/\d+(?:\/watch\/providers|\/recommendations)?$/.test(path)
      || /^movie\/\d+\/release_dates$/.test(path)
      || /^trending\/(all|movie|tv)\/(day|week)$/.test(path)
      || /^discover\/(movie|tv)$/.test(path)
      || /^find\/tt\d+$/.test(path);
  }

  if (service === "google-books") {
    return path === "volumes";
  }

  if (service === "youtube") {
    return path === "metadata";
  }

  if (service === "brasil-api") {
    return /^isbn\/v1\/[0-9X]+$/i.test(path);
  }

  if (service === "letterboxd") {
    return /^[A-Za-z0-9_]{1,40}\/rss\/$/.test(path);
  }

  if (service === "goodreads") {
    return /^review\/list_rss\/\d{1,12}$/.test(path);
  }

  if (service === "myanimelist") {
    return /^(animelist|mangalist)\/[A-Za-z0-9_-]{2,30}\/load\.json$/.test(path);
  }

  return path === "search.json"
    || path === "api/books"
    || /^works\/OL\d+W(?:\.json|\/editions\.json)$/i.test(path)
    || /^isbn\/[0-9X-]+\.json$/i.test(path);
}

function assertSafeEndpoint(service: CatalogProxyService, endpoint: string) {
  if (
    !endpoint
    || endpoint.startsWith("/")
    || endpoint.startsWith("//")
    || endpoint.includes("://")
    || endpoint.includes("..")
    || !isAllowedEndpoint(service, endpoint)
  ) {
    throw new Error("Endpoint invalido para o proxy de catalogo.");
  }
}

function getClientIp(req: ApiRequest) {
  const forwardedFor = req.headers["x-forwarded-for"];
  const value = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor;

  return value?.split(",")[0]?.trim() || req.socket.remoteAddress || "unknown";
}

function isWithinRateLimit(req: ApiRequest, userId: string) {
  const now = Date.now();
  const rateLimitKey = `${userId}:${getClientIp(req)}`;
  const current = proxyRateLimits.get(rateLimitKey);

  if (!current || now >= current.resetAt) {
    proxyRateLimits.set(rateLimitKey, { count: 1, resetAt: now + rateLimitWindowMs });
    return true;
  }

  if (current.count >= rateLimitMaxRequests) return false;

  current.count += 1;

  if (proxyRateLimits.size > 500) {
    for (const [key, entry] of proxyRateLimits) {
      if (now >= entry.resetAt) proxyRateLimits.delete(key);
    }
  }

  return true;
}

function logProxyRequest(service: CatalogProxyService, endpoint: string, method: string | undefined, status: number) {
  console.info("[catalog-proxy]", JSON.stringify({ service, endpoint: getEndpointPath(endpoint), method, status }));
}

function delay(milliseconds: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, milliseconds));
}

function getRetryDelay(response: Response, attempt: number) {
  const retryAfter = Number(response.headers.get("retry-after"));

  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(retryAfter * 1_000, 3_000);
  }

  return 250 * 2 ** attempt;
}

async function fetchWithRetry(input: string | URL, init?: RequestInit) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), upstreamTimeoutMs);

    try {
      const response = await fetch(input, { ...init, signal: controller.signal });

      if ((response.status === 429 || response.status >= 500) && attempt === 0) {
        await response.arrayBuffer();
        await delay(getRetryDelay(response, attempt));
        continue;
      }

      return response;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error("O servico de catálogo não respondeu.");
}

async function getIgdbAccessToken(clientId: string, clientSecret: string) {
  if (igdbAccessToken && Date.now() < igdbTokenExpiresAt) {
    return igdbAccessToken;
  }

  if (igdbTokenPromise) return igdbTokenPromise;

  igdbTokenPromise = (async () => {
    const response = await fetchWithRetry("https://id.twitch.tv/oauth2/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      }),
    });

  if (!response.ok) {
    throw new Error("Não foi possível autenticar na IGDB.");
  }
    if (!response.ok) {
      throw new Error("Não foi possivel autenticar na IGDB.");
    }

    const data = (await response.json()) as TwitchTokenResponse;

    igdbAccessToken = data.access_token;
    igdbTokenExpiresAt = Date.now() + Math.max(0, data.expires_in - 60) * 1_000;

    return igdbAccessToken;
  })();

  try {
    return await igdbTokenPromise;
  } finally {
    igdbTokenPromise = null;
  }
}

async function requestIgdb(clientId: string, token: string, endpoint: string, body: string) {
  return fetchWithRetry(`https://api.igdb.com/v4/${endpoint}`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      "Client-ID": clientId,
      "Content-Type": "text/plain",
    },
    body,
  });
}

async function fetchIgdb(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "POST") {
    return { response: null, error: `Metodo ${req.method} não permitido para IGDB. Use POST.`, statusCode: 405 };
  }

  const clientId = getEnvValue("IGDB_CLIENT_ID", "VITE_IGDB_CLIENT_ID");
  const clientSecret = getEnvValue("IGDB_CLIENT_SECRET", "VITE_IGDB_CLIENT_SECRET");

  if (!clientId || !clientSecret) {
    return { response: null, error: "Configure IGDB_CLIENT_ID e IGDB_CLIENT_SECRET.", statusCode: 500 };
  }

  const body = await readRequestBody(req);

  if (!body.trim()) {
    return { response: null, error: "Query vazia para IGDB.", statusCode: 400 };
  }

  let token = await getIgdbAccessToken(clientId, clientSecret);
  let response = await requestIgdb(clientId, token, endpoint, body);

  if (response.status === 401) {
    igdbAccessToken = "";
    igdbTokenExpiresAt = 0;
    token = await getIgdbAccessToken(clientId, clientSecret);
    response = await requestIgdb(clientId, token, endpoint, body);
  }

  return { response, error: "", statusCode: response.status };
}

async function fetchSteam(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para Steam. Use GET.`, statusCode: 405 };
  }

  const response = await fetchWithRetry(`https://store.steampowered.com/${endpoint}`);

  return { response, error: "", statusCode: response.status };
}

async function fetchHltb(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} nao permitido para HLTB. Use GET.`, statusCode: 405 };
  }

  const url = new URL(endpoint, "https://horizon.local");
  const title = url.searchParams.get("title")?.trim() ?? "";

  if (title.length < 2 || title.length > 150) {
    return { response: null, error: serverText(getRequestLanguage(req), "invalidHltbTitle"), statusCode: 400 };
  }

  const result = await hltbService.search(title, { modifier: SearchModifier.HIDE_DLC });

  if (!result.success) {
    return { response: null, error: serverText(getRequestLanguage(req), "hltbFailed"), statusCode: 502 };
  }

  const items = result.data.slice(0, 10).map((item) => ({
    alias: item.alias,
    id: item.id,
    mainTime: item.mainTime,
    name: item.name,
    releaseYear: item.releaseYear,
    similarity: item.similarity,
    type: item.type,
  }));
  const response = new Response(JSON.stringify({ items }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });

  return { response, error: "", statusCode: 200 };
}

async function fetchTmdb(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para TMDB. Use GET.`, statusCode: 405 };
  }

  const tmdbAccessToken = getEnvValue("TMDB_ACCESS_TOKEN", "VITE_TMDB_ACCESS_TOKEN");
  const tmdbApiKey = getEnvValue("TMDB_API_KEY", "VITE_TMDB_API_KEY");

  if (!tmdbAccessToken && !tmdbApiKey) {
    return { response: null, error: "Configure TMDB_ACCESS_TOKEN ou TMDB_API_KEY.", statusCode: 500 };
  }

  const url = new URL(endpoint, "https://api.themoviedb.org/3/");

  if (!tmdbAccessToken && tmdbApiKey) {
    url.searchParams.set("api_key", tmdbApiKey);
  }

  const response = await fetchWithRetry(url, {
    headers: tmdbAccessToken
      ? { Authorization: `Bearer ${tmdbAccessToken}`, Accept: "application/json" }
      : { Accept: "application/json" },
  });

  return { response, error: "", statusCode: response.status };
}

const PUBLIC_FEED_HOSTS: Record<"goodreads" | "letterboxd" | "myanimelist", string> = {
  goodreads: "https://www.goodreads.com/",
  letterboxd: "https://letterboxd.com/",
  myanimelist: "https://myanimelist.net/",
};

async function fetchPublicFeed(service: "goodreads" | "letterboxd" | "myanimelist", req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido. Use GET.`, statusCode: 405 };
  }

  const response = await fetchWithRetry(new URL(endpoint, PUBLIC_FEED_HOSTS[service]), {
    headers: {
      Accept: service === "myanimelist" ? "application/json" : "application/rss+xml, application/xml, text/xml",
      "User-Agent": "Mozilla/5.0 (compatible; Horizon/1.0; +https://horizon.app)",
    },
  });

  if (response.status === 404) {
    return { response: null, error: serverText(getRequestLanguage(req), "profileNotFoundOrPrivate"), statusCode: 404 };
  }

  return { response, error: "", statusCode: response.status };
}

async function fetchItunes(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para iTunes. Use GET.`, statusCode: 405 };
  }

  const response = await fetchWithRetry(new URL(endpoint, "https://itunes.apple.com/"), {
    headers: { Accept: "application/json" },
  });

  return { response, error: "", statusCode: response.status };
}

async function fetchStreamingAvailability(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para Streaming Availability. Use GET.`, statusCode: 405 };
  }

  const apiKey = getEnvValue("STREAMING_AVAILABILITY_API_KEY", "RAPIDAPI_KEY").trim().replace(/^["']|["']$/g, "");

  if (!apiKey) {
    return { response: null, error: "Configure STREAMING_AVAILABILITY_API_KEY.", statusCode: 503 };
  }

  const showId = getEndpointPath(endpoint).replace(/^shows\//, "");
  const url = new URL(`shows/${encodeURIComponent(showId)}`, "https://streaming-availability.p.rapidapi.com/");
  const requestedCountry = new URL(endpoint, "https://horizon.local").searchParams.get("country") ?? "br";
  url.searchParams.set("country", /^[a-z]{2}$/i.test(requestedCountry) ? requestedCountry.toLowerCase() : "br");
  url.searchParams.set("series_granularity", "show");
  url.searchParams.set("output_language", "en");

  const response = await fetchWithRetry(url, {
    headers: {
      Accept: "application/json",
      "X-RapidAPI-Host": "streaming-availability.p.rapidapi.com",
      "X-RapidAPI-Key": apiKey,
    },
  });

  return { response, error: "", statusCode: response.status };
}

async function fetchGoogleBooks(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para Google Books. Use GET.`, statusCode: 405 };
  }

  const url = new URL(endpoint, "https://www.googleapis.com/books/v1/");
  const apiKey = getEnvValue("GOOGLE_BOOKS_API_KEY");

  if (!apiKey) {
    const response = new Response(JSON.stringify({ totalItems: 0, items: [] }), {
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });

    return { response, error: "", statusCode: 200 };
  }

  url.searchParams.set("key", apiKey);

  const response = await fetchWithRetry(url, {
    headers: { Accept: "application/json" },
  });

  return { response, error: "", statusCode: response.status };
}

async function fetchYoutube(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para YouTube. Use GET.`, statusCode: 405 };
  }

  const url = new URL(endpoint, "https://horizon.local");
  const videoId = url.searchParams.get("videoId")?.trim() ?? "";

  if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    return { response: null, error: serverText(getRequestLanguage(req), "invalidYoutubeLink"), statusCode: 400 };
  }

  const metadataUrl = new URL("https://www.youtube.com/oembed");
  metadataUrl.searchParams.set("url", `https://www.youtube.com/watch?v=${videoId}`);
  metadataUrl.searchParams.set("format", "json");
  const response = await fetchWithRetry(metadataUrl, {
    headers: { Accept: "application/json" },
  });

  return { response, error: "", statusCode: response.status };
}

async function fetchBrasilApi(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para BrasilAPI. Use GET.`, statusCode: 405 };
  }

  const response = await fetchWithRetry(`https://brasilapi.com.br/api/${endpoint}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": "Horizon/1.0",
    },
  });

  return { response, error: "", statusCode: response.status };
}

async function waitForBooksRequestSlot(intervalMs: number) {
  const scheduled = booksSchedule.then(async () => {
    const waitTime = Math.max(0, nextBooksRequestAt - Date.now());

    if (waitTime > 0) await delay(waitTime);

    nextBooksRequestAt = Date.now() + intervalMs;
  });

  booksSchedule = scheduled.catch(() => undefined);
  await scheduled;
}

async function fetchBooks(req: ApiRequest, endpoint: string): Promise<ProxyFetchResult> {
  if (req.method !== "GET") {
    return { response: null, error: `Metodo ${req.method} não permitido para Open Library. Use GET.`, statusCode: 405 };
  }

  const contact = getEnvValue("OPEN_LIBRARY_CONTACT");
  await waitForBooksRequestSlot(contact ? 350 : 1_000);

  const response = await fetchWithRetry(`https://openlibrary.org/${endpoint}`, {
    headers: {
      Accept: "application/json",
      "User-Agent": contact ? `Horizon/1.0 (${contact})` : "Horizon/1.0",
    },
  });

  return { response, error: "", statusCode: response.status };
}

async function fetchCatalogService(service: CatalogProxyService, req: ApiRequest, endpoint: string) {
  if (service === "igdb") return fetchIgdb(req, endpoint);
  if (service === "steam") return fetchSteam(req, endpoint);
  if (service === "hltb") return fetchHltb(req, endpoint);
  if (service === "tmdb") return fetchTmdb(req, endpoint);
  if (service === "streaming-availability") return fetchStreamingAvailability(req, endpoint);
  if (service === "itunes") return fetchItunes(req, endpoint);
  if (service === "google-books") return fetchGoogleBooks(req, endpoint);
  if (service === "youtube") return fetchYoutube(req, endpoint);
  if (service === "brasil-api") return fetchBrasilApi(req, endpoint);
  if (service === "goodreads" || service === "letterboxd" || service === "myanimelist") return fetchPublicFeed(service, req, endpoint);

  return fetchBooks(req, endpoint);
}

function isAbortError(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const language = getRequestLanguage(req);

  try {
    setCorsHeaders(res);

    if (req.method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }

    const clients = getSupabaseServerClients();
    if (!clients) {
      sendJson(res, 503, { ok: false, message: serverText(language, "catalogUnavailable") });
      return;
    }

    const user = await authenticateRequest(req, clients);
    if (!user) {
      sendJson(res, 401, { ok: false, message: serverText(language, "catalogSignIn") });
      return;
    }

    if (!isWithinRateLimit(req, user.id)) {
      res.setHeader("Retry-After", "60");
      sendJson(res, 429, { ok: false, message: serverText(language, "catalogRateLimited") });
      return;
    }

    const { service, endpoint } = getRequestParams(req);

    if (service === "book-cover") {
      if (req.method !== "POST") {
        sendJson(res, 405, { ok: false, message: serverText(language, "methodNotAllowed") });
        return;
      }

      const body = JSON.parse(await readRequestBody(req) || "{}") as { mediaItemId?: unknown };
      const mediaItemId = typeof body.mediaItemId === "string" && /^[0-9a-f-]{36}$/i.test(body.mediaItemId) ? body.mediaItemId : null;
      const cover = mediaItemId ? await persistBookCover(clients.adminClient, user.id, mediaItemId) : null;
      sendJson(res, 200, { ok: true, cover });
      return;
    }

    if (!service && !endpoint) {
      sendJson(res, 200, { ok: true, name: "catalog-proxy" });
      return;
    }

    if (!isCatalogProxyService(service)) {
      sendJson(res, 400, { ok: false, message: serverText(language, "catalogInvalidService") });
      return;
    }

    assertSafeEndpoint(service, endpoint);

    if (req.method === "POST") req.body = await readRequestBody(req);

    const ttlSeconds = req.method === "GET" || service === "igdb" ? getCatalogCacheTtlSeconds(service, endpoint) : 0;
    const cacheKey = ttlSeconds ? getCatalogCacheKey(service, req.method ?? "GET", endpoint, typeof req.body === "string" ? req.body : "") : "";
    const cached = cacheKey ? await readCatalogCache(clients.adminClient, cacheKey) : null;

    if (cached) {
      logProxyRequest(service, endpoint, req.method, 200);
      res.statusCode = 200;
      res.setHeader("Content-Type", cached.contentType);
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
      res.setHeader("X-Horizon-Cache", "hit");
      res.end(cached.payload);
      return;
    }

    const { response, error, statusCode } = await fetchCatalogService(service, req, endpoint);

    if (!response) {
      logProxyRequest(service, endpoint, req.method, statusCode);
      sendJson(res, statusCode, { ok: false, service, method: req.method, message: error });
      return;
    }

    logProxyRequest(service, endpoint, req.method, statusCode);

    if (cacheKey && response.ok) {
      const contentType = response.headers.get("content-type") ?? "application/json; charset=utf-8";
      const payload = trimCatalogPayload(service, endpoint, await response.text());

      await Promise.all([
        writeCatalogCache(clients.adminClient, { contentType, endpoint, key: cacheKey, payload, service, ttlSeconds }),
        ingestCatalogWorks(clients.adminClient, service, endpoint, payload),
        ingestCatalogBooks(clients.adminClient, service, endpoint, payload),
      ]);
      res.statusCode = response.status;
      res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
      res.setHeader("X-Horizon-Cache", "miss");
      res.end(payload);
      return;
    }

    await pipeFetchResponse(res, response, req.method === "GET");
  } catch (error) {
    console.error("[catalog-proxy]", error);
    sendJson(res, isAbortError(error) ? 504 : 500, {
      ok: false,
      message: serverText(language, isAbortError(error) ? "catalogTimeout" : "catalogError"),
    });
  }
}
