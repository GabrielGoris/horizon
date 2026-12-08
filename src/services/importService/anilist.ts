import type { ImportEntry, ResolvedImportEntry } from "./types";
import { t } from "../../i18n/index.ts";

const ANILIST_URL = "https://graphql.anilist.co";

const MEDIA_FIELDS = `
  id idMal type format episodes chapters volumes genres countryOfOrigin bannerImage
  description(asHtml: false)
  title { romaji english native }
  synonyms
  coverImage { extraLarge large }
  startDate { year }
  studios(isMain: true) { nodes { name } }
  staff(perPage: 1, sort: RELEVANCE) { nodes { name { full } } }
`;

const LIST_QUERY = `query ($userName: String, $type: MediaType) {
  MediaListCollection(userName: $userName, type: $type) {
    lists {
      entries {
        status
        score(format: POINT_100)
        progress
        completedAt { year month day }
        media { ${MEDIA_FIELDS} }
      }
    }
  }
}`;

const MAL_QUERY = `query ($ids: [Int], $type: MediaType) {
  Page(perPage: 50) { media(idMal_in: $ids, type: $type) { ${MEDIA_FIELDS} } }
}`;

const GENRES: Record<string, string> = {
  Action: t("errors.acao"),
  Adventure: t("errors.aventura"),
  Comedy: t("errors.comedia"),
  Drama: "Drama",
  Ecchi: "Ecchi",
  Fantasy: t("errors.fantasia"),
  Horror: t("errors.terror"),
  "Mahou Shoujo": t("errors.mahouShoujo"),
  Mecha: "Mecha",
  Music: t("errors.musica"),
  Mystery: t("errors.misterio"),
  Psychological: t("errors.psicologico"),
  Romance: "Romance",
  "Sci-Fi": t("errors.ficcaoCientifica"),
  "Slice of Life": t("errors.sliceOfLife"),
  Sports: t("errors.esportes"),
  Supernatural: t("errors.sobrenatural"),
  Thriller: t("errors.suspense"),
};

type AniListDate = { day?: number | null; month?: number | null; year?: number | null } | null;

export type AniListMedia = {
  bannerImage?: string | null;
  countryOfOrigin?: string | null;
  coverImage?: { extraLarge?: string | null; large?: string | null } | null;
  description?: string | null;
  episodes?: number | null;
  format?: string | null;
  genres?: string[] | null;
  id: number;
  idMal?: number | null;
  staff?: { nodes?: Array<{ name?: { full?: string | null } | null }> | null } | null;
  startDate?: { year?: number | null } | null;
  studios?: { nodes?: Array<{ name?: string | null }> | null } | null;
  synonyms?: string[] | null;
  title?: { english?: string | null; native?: string | null; romaji?: string | null } | null;
  type?: "ANIME" | "MANGA" | null;
};

type AniListListEntry = {
  completedAt?: AniListDate;
  media?: AniListMedia | null;
  score?: number | null;
  status?: string | null;
};

async function requestAniList<T>(query: string, variables: Record<string, unknown>) {
  const response = await fetch(ANILIST_URL, {
    body: JSON.stringify({ query, variables }),
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    method: "POST",
  });
  const payload = await response.json().catch(() => null) as { data?: T; errors?: Array<{ message?: string; status?: number }> } | null;

  if (!response.ok || !payload?.data) {
    const message = payload?.errors?.[0]?.message ?? "";
    if (response.status === 404 || /not found/i.test(message)) throw new Error(t("errors.naoEncontramosEsseUsuarioNo"));
    if (/private/i.test(message)) throw new Error(t("errors.aListaDesseUsuarioNo"));
    throw new Error(response.status === 429 ? t("errors.oAnilistPediuUmaPausa") : t("errors.naoFoiPossivelFalarCom"));
  }

  return payload.data;
}

function toDate(date?: AniListDate) {
  if (!date?.year || !date.month || !date.day) return undefined;
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

function stripHtml(value?: string | null) {
  return (value ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
}

function getStatus(status?: string | null): ImportEntry["status"] {
  if (status === "COMPLETED") return "complete";
  if (status === "CURRENT" || status === "REPEATING" || status === "PAUSED") return "in_progress";
  if (status === "DROPPED") return "dropped";
  return "queue";
}

export function applyAniListMedia(entry: ImportEntry, media: AniListMedia): ResolvedImportEntry {
  const isAnime = media.type !== "MANGA";
  const titles = [media.title?.english, media.title?.romaji, media.title?.native, ...(media.synonyms ?? [])].filter((title): title is string => Boolean(title));
  const cover = media.coverImage?.extraLarge || media.coverImage?.large || "";

  return {
    ...entry,
    altTitles: [...new Set([entry.title, ...titles])],
    anilistId: media.id,
    backdrop: media.bannerImage || cover,
    bookFormat: isAnime ? undefined : media.format === "NOVEL" ? "book" : "manga",
    category: (media.genres ?? []).filter((genre) => genre !== "Hentai").slice(0, 3).map((genre) => GENRES[genre] ?? genre).join(", "),
    cover,
    creator: isAnime ? media.studios?.nodes?.[0]?.name ?? "" : media.staff?.nodes?.[0]?.name?.full ?? "",
    description: stripHtml(media.description),
    episodes: isAnime && media.episodes ? media.episodes : undefined,
    isMatched: true,
    malId: media.idMal ?? entry.malId,
    mediaFormat: isAnime ? (media.format === "MOVIE" ? "movie" : "series") : undefined,
    meta: media.countryOfOrigin ?? "",
    title: media.title?.english || media.title?.romaji || entry.title,
    type: isAnime ? "animes" : "books",
    year: media.startDate?.year ? String(media.startDate.year) : entry.year,
  };
}

export async function fetchAniListLibrary(userName: string): Promise<ResolvedImportEntry[]> {
  const name = userName.trim().replace(/^@/, "").replace(/^https?:\/\/anilist\.co\/user\//i, "").replace(/\/.*$/, "");
  if (!name) throw new Error(t("errors.informeSeuUsuarioDoAnilist"));

  const results: ResolvedImportEntry[] = [];

  for (const type of ["ANIME", "MANGA"] as const) {
    const data = await requestAniList<{ MediaListCollection?: { lists?: Array<{ entries?: AniListListEntry[] }> } }>(LIST_QUERY, { type, userName: name });
    const seen = new Set<number>();

    data.MediaListCollection?.lists?.forEach((list) => list.entries?.forEach((listEntry) => {
      const media = listEntry.media;
      if (!media || seen.has(media.id)) return;
      seen.add(media.id);

      const status = getStatus(listEntry.status);
      const score = Number(listEntry.score);
      const base: ImportEntry = {
        completedAt: status === "complete" ? toDate(listEntry.completedAt) : undefined,
        key: `anilist:${media.id}`,
        rating: score > 0 ? Math.min(5, Math.max(0.5, Math.round((score / 20) * 2) / 2)) : undefined,
        status,
        title: media.title?.english || media.title?.romaji || "",
        type: type === "ANIME" ? "animes" : "books",
      };

      results.push(applyAniListMedia(base, media));
    }));
  }

  return results;
}

export async function resolveMalEntries(entries: ImportEntry[], onProgress: (done: number) => void): Promise<ResolvedImportEntry[]> {
  const resolved = new Map<string, ResolvedImportEntry>();
  let done = 0;

  for (const type of ["ANIME", "MANGA"] as const) {
    const pending = entries.filter((entry) => entry.malId && (entry.type === "animes") === (type === "ANIME"));

    for (let start = 0; start < pending.length; start += 50) {
      const chunk = pending.slice(start, start + 50);
      const data = await requestAniList<{ Page?: { media?: AniListMedia[] } }>(MAL_QUERY, { ids: chunk.map((entry) => entry.malId), type });
      const byMalId = new Map((data.Page?.media ?? []).map((media) => [media.idMal, media]));

      chunk.forEach((entry) => {
        const media = byMalId.get(entry.malId);
        if (media) resolved.set(entry.key, applyAniListMedia(entry, media));
      });

      done += chunk.length;
      onProgress(done);
    }
  }

  return entries.map((entry) => resolved.get(entry.key) ?? { ...entry, isMatched: false });
}
