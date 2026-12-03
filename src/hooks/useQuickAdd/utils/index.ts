import type { CreateMediaDTO } from "../../../schemas/media/dto/create-media.dto";
import { applyBookCatalogDetails, getBookDetails } from "../../../services/bookCatalogService";
import { applyGameCatalogDetails, getGameDetails } from "../../../services/gameCatalogService";
import { applyMovieCatalogDetails, getMovieDetails } from "../../../services/movieCatalogService";
import type { MediaItem, MediaType } from "../../../types";
import type { QuickAddTarget } from "../types";

export function getQuickAddKey(target: QuickAddTarget) {
  if (target.kind === "movie") return `movie:${target.result.mediaType}:${target.result.id}`;

  return `${target.kind}:${target.result.source}:${target.result.id}`;
}

function withoutEmpty(fields: Partial<CreateMediaDTO>) {
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== null)) as Partial<CreateMediaDTO>;
}

async function loadCatalogFields(target: QuickAddTarget): Promise<Partial<CreateMediaDTO>> {
  if (target.kind === "movie") {
    const movie = target.result;
    const details = await getMovieDetails(movie).catch(() => null);
    const fields = applyMovieCatalogDetails(details ?? { ...movie, creator: "", director: "", description: "", runtimeMinutes: "", seasonCount: "", episodeCount: "" });

    return { ...fields, backdrop: details?.backdrop || movie.backdrop || details?.cover || movie.cover };
  }

  if (target.kind === "game") {
    const game = target.result;
    const details = await getGameDetails(game).catch(() => null);
    const fields = applyGameCatalogDetails(details ?? { ...game, creator: "", description: "", campaignHours: "" });

    return { ...fields, backdrop: details?.backdrop || game.backdrop || details?.cover || game.cover };
  }

  const book = target.result;
  const details = await getBookDetails(book).catch(() => null);
  const fields = applyBookCatalogDetails(details ?? { ...book, description: "" });

  return { ...fields, backdrop: details?.backdrop || book.backdrop || details?.cover || book.cover };
}

const fieldsCache = new Map<string, Promise<Partial<CreateMediaDTO>>>();

function getCatalogFields(target: QuickAddTarget) {
  const key = getQuickAddKey(target);
  const cached = fieldsCache.get(key);
  if (cached) return cached;

  const request = loadCatalogFields(target).then(withoutEmpty);
  fieldsCache.set(key, request);
  return request;
}

export async function buildQuickAddMedia(target: QuickAddTarget, type: MediaType): Promise<CreateMediaDTO> {
  const fields = await getCatalogFields(target);

  return { ...fields, status: "queue", title: fields.title ?? target.result.title, type };
}

export function toPreviewItem(target: QuickAddTarget, type: MediaType, data?: CreateMediaDTO | null): MediaItem {
  const { cover, releaseYear, title } = target.result;

  return {
    backdrop: data?.backdrop || target.result.backdrop || cover,
    category: data?.category || target.result.category,
    cover: data?.cover || cover,
    creator: data?.creator || (target.kind === "book" ? target.result.author : ""),
    description: data?.description || "",
    id: getQuickAddKey(target),
    media_format: target.kind === "movie" ? (target.result.mediaType === "tv" ? "series" : "movie") : undefined,
    meta: data?.meta || "",
    page_count: data?.page_count,
    rating: "",
    releaseYear: data?.release_year || releaseYear,
    status: "queue",
    title: data?.title || title,
    type,
  };
}
