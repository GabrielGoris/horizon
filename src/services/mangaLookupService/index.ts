const ANILIST_URL = "https://graphql.anilist.co";
const CACHE_PREFIX = "horizon:manga-lookup:";
const NEGATIVE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REQUEST_GAP_MS = 800;
const MANGA_FORMATS = new Set(["MANGA", "ONE_SHOT"]);

const QUERY = `query ($search: String) {
  Page(perPage: 8) {
    media(search: $search, type: MANGA) {
      format
      synonyms
      title { romaji english native }
    }
  }
}`;

type AniListManga = {
  format?: string | null;
  synonyms?: string[] | null;
  title?: { english?: string | null; native?: string | null; romaji?: string | null } | null;
};

const hints = new Map<string, boolean>();
const queue: string[] = [];
const queued = new Set<string>();
const listeners = new Set<() => void>();
let isProcessing = false;
let version = 0;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function readCache(key: string) {
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return undefined;

    const { checkedAt, isManga } = JSON.parse(raw) as { checkedAt: number; isManga: boolean };
    if (!isManga && Date.now() - checkedAt > NEGATIVE_TTL_MS) return undefined;
    return isManga;
  } catch {
    return undefined;
  }
}

function writeCache(key: string, isManga: boolean) {
  try {
    window.localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ checkedAt: Date.now(), isManga }));
  } catch {
    return;
  }
}

function setHint(key: string, isManga: boolean) {
  hints.set(key, isManga);
  version += 1;
  listeners.forEach((listener) => listener());
}

async function lookup(key: string) {
  const response = await fetch(ANILIST_URL, {
    body: JSON.stringify({ query: QUERY, variables: { search: key } }),
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    method: "POST",
  });

  if (!response.ok) throw new Error(`AniList ${response.status}`);

  const data = await response.json() as { data?: { Page?: { media?: AniListManga[] } } };
  const media = data.data?.Page?.media ?? [];

  return media.some((entry) => {
    if (!MANGA_FORMATS.has(String(entry.format))) return false;
    const names = [entry.title?.romaji, entry.title?.english, entry.title?.native, ...(entry.synonyms ?? [])];
    return names.some((name) => name && normalize(name) === key);
  });
}

async function processQueue() {
  if (isProcessing) return;
  isProcessing = true;

  while (queue.length) {
    const key = queue.shift() as string;

    try {
      const isManga = await lookup(key);
      writeCache(key, isManga);
      setHint(key, isManga);
    } catch (error) {
      console.warn("Não foi possível conferir se é mangá.", error);
    } finally {
      queued.delete(key);
    }

    await new Promise((resolve) => window.setTimeout(resolve, REQUEST_GAP_MS));
  }

  isProcessing = false;
}

export function getMangaHint(seriesTitle: string) {
  const key = normalize(seriesTitle);
  if (!key) return undefined;
  if (hints.has(key)) return hints.get(key);

  const cached = readCache(key);
  if (cached !== undefined) hints.set(key, cached);
  return cached;
}

export function requestMangaHint(seriesTitle: string) {
  const key = normalize(seriesTitle);
  if (key.length < 2 || getMangaHint(seriesTitle) !== undefined || queued.has(key)) return;
  if (typeof navigator !== "undefined" && !navigator.onLine) return;

  queued.add(key);
  queue.push(key);
  void processQueue();
}

export function subscribeMangaHints(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getMangaHintsVersion() {
  return version;
}
