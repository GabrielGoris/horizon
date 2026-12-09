import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MediaPreviewSheet } from "../../components/MediaPreviewSheet";
import { WantTooActions } from "../../components/MediaPreviewSheet/components/WantTooActions";
import { getMediaStatusLabel } from "../../consts/mediaStatus";
import { supabase } from "../../lib/supabase";
import { findInMyLibrary } from "../../services/libraryCopyService";
import { fetchProfileLibrary } from "../../services/mediaService";
import type { ReviewEntry } from "../../services/reviewService/types";
import type { MediaItem } from "../../types";
import { t } from "../../i18n/index.ts";

type PreviewState = { authorName: string; isLoading: boolean; item: MediaItem; reviewId: string };

const libraryRequests = new Map<string, Promise<MediaItem[]>>();

function loadAuthorLibrary(authorId: string) {
  const cached = libraryRequests.get(authorId);
  if (cached) return cached;

  const request = fetchProfileLibrary(authorId).catch((error) => {
    libraryRequests.delete(authorId);
    throw error;
  });
  libraryRequests.set(authorId, request);
  return request;
}

function toMediaItem({ media }: ReviewEntry): MediaItem {
  return {
    backdrop: media.backdrop ?? undefined,
    book_format: media.book_format ?? undefined,
    category: media.category ?? "",
    cover: media.cover ?? "",
    creator: media.creator ?? "",
    description: "",
    id: media.id,
    media_format: media.media_format ?? undefined,
    meta: "",
    rating: media.rating === null || media.rating === undefined ? "" : String(media.rating),
    releaseYear: media.release_year === null || media.release_year === undefined ? "" : String(media.release_year),
    status: media.status,
    title: media.title,
    type: media.type,
    volume_number: media.volume_number ?? undefined,
  };
}

export function useReviewMediaOpener() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState<PreviewState | null>(null);

  const open = useCallback(async (entry: ReviewEntry) => {
    const { data } = await supabase.auth.getSession();

    if (data.session?.user.id === entry.review.user_id) {
      navigate(`/dossier/${entry.media.id}`);
      return;
    }

    const partial = toMediaItem(entry);
    const ownedId = await findInMyLibrary(partial).catch(() => null);

    if (ownedId) {
      navigate(`/dossier/${ownedId}`);
      return;
    }

    const reviewId = entry.review.id;
    setPreview({ authorName: entry.author.display_name || `@${entry.author.username}`, isLoading: true, item: partial, reviewId });

    loadAuthorLibrary(entry.review.user_id)
      .then((items) => items.find((item) => item.id === entry.media.id) ?? partial)
      .catch(() => partial)
      .then((item) => setPreview((current) => (current?.reviewId === reviewId ? { ...current, isLoading: false, item } : current)));
  }, [navigate]);

  const close = useCallback(() => setPreview(null), []);

  const sheet = preview ? (
    <MediaPreviewSheet
      actions={preview.isLoading
        ? <span className="flex h-11 w-full animate-pulse items-center justify-center rounded-lg bg-white/[0.05] font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-500">{t("social.carregando2")}</span>
        : <WantTooActions item={preview.item} />}
      context={<>{preview.authorName}: <strong className="text-noir-champagne">{getMediaStatusLabel(preview.item.status, preview.item.type)}</strong></>}
      isLoadingDetails={preview.isLoading}
      item={preview.item}
      onClose={close}
      showRating
    />
  ) : null;

  return { open: (entry: ReviewEntry) => void open(entry), sheet };
}
