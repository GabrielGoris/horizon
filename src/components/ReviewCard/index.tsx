import { getIntlLocale, t } from "../../i18n/index.ts";
import { Image, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { getMediaStatusLabel } from "../../consts/mediaStatus";
import { formatRelativeTime, parseReviewVideo } from "../../services/reviewService/utils";
import { resizeTmdbImage, retryWithTmdbFallback } from "../../utils/mediaImages";
import { useMangaHint } from "../../hooks/useMediaTypeTag";
import { getMediaTypeTag } from "../../utils/mediaTypeLabel";
import { ProfileAvatar } from "../ProfileAvatar";
import { SupporterBadge } from "../SupporterBadge";
import { ReviewVideoEmbed } from "./components/ReviewVideoEmbed";
import { SpoilerText } from "./components/SpoilerText";
import type { ReviewCardProps } from "./types";


export function ReviewCard({ entry, onOpenMedia, showAuthor = true }: ReviewCardProps) {
  const { author, media, review } = entry;
  const name = author.display_name || author.username;
  const rating = Number.parseFloat(String(media.rating ?? ""));
  const mangaHint = useMangaHint(media);
  const typeLabel = getMediaTypeTag(media, mangaHint);
  const video = parseReviewVideo(review.video_url);

  return (
    <article className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/[0.02] p-5">
      {showAuthor && (
        <header className="flex items-center gap-3">
          <Link to={`/u/${author.username}`} className="flex min-w-0 items-center gap-3 hover:opacity-85">
            <ProfileAvatar avatarUrl={author.avatar_url} name={name} />
            <span className="min-w-0">
              <strong className="flex items-center gap-1.5 truncate text-sm text-white">{name}{author.is_supporter && <SupporterBadge compact />}</strong>
              <span className="block truncate text-xs text-neutral-500">@{author.username}</span>
            </span>
          </Link>
          <time dateTime={review.created_at} className="ml-auto shrink-0 text-xs text-neutral-500">{formatRelativeTime(review.created_at)}</time>
        </header>
      )}

      <div
        role={onOpenMedia ? "button" : undefined}
        tabIndex={onOpenMedia ? 0 : undefined}
        aria-label={onOpenMedia ? t("social.openTitle", { title: media.title }) : undefined}
        onClick={onOpenMedia}
        onKeyDown={onOpenMedia ? (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpenMedia();
          }
        } : undefined}
        className={`flex gap-4 ${onOpenMedia ? "-m-2 cursor-pointer rounded-lg p-2 transition-colors hover:bg-white/[0.03]" : ""}`}
      >
        <span className="block aspect-[2/3] w-16 shrink-0 overflow-hidden bg-white/[0.04] shadow-md shadow-black/40">
          {media.cover
            ? <img src={resizeTmdbImage(media.cover, "w185")} alt="" loading="lazy" onError={retryWithTmdbFallback} className="h-full w-full object-cover" />
            : <span className="flex h-full w-full items-center justify-center text-neutral-700"><Image size={16} /></span>}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-noir-gold">{typeLabel}</span>
          <h3 className="font-serif text-lg font-extrabold leading-tight text-white">{media.title}</h3>
          <p className="text-xs text-neutral-500">{[media.creator, media.release_year].filter(Boolean).join(" · ")}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            {Number.isFinite(rating) && rating > 0 && (
              <span className="flex items-center gap-1"><Star size={12} className="fill-noir-gold text-noir-gold" />{rating.toLocaleString(getIntlLocale(), { maximumFractionDigits: 1 })}</span>
            )}
            <span className="text-neutral-600">{getMediaStatusLabel(media.status, media.type)}</span>
            {!showAuthor && <time dateTime={review.created_at} className="text-neutral-600">· {formatRelativeTime(review.created_at)}</time>}
          </div>
        </div>
      </div>

      <SpoilerText key={review.id} hasSpoiler={review.has_spoiler} text={review.body} />
      {video && <ReviewVideoEmbed video={video} />}
    </article>
  );
}
