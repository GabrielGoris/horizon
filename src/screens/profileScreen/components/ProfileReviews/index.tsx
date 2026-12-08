import { useCallback } from "react";
import { ReviewCard } from "../../../../components/ReviewCard";
import { useInfiniteList } from "../../../../hooks/useInfiniteList";
import { useReviewMediaOpener } from "../../../../hooks/useReviewMediaOpener";
import { useReviewList } from "../../../../hooks/useReviewList";
import { fetchProfileReviews } from "../../../../services/reviewService";
import type { ProfileReviewsProps } from "../types";
import { t } from "../../../../i18n/index.ts";

export function ProfileReviews({ isSelf, ownerId }: ProfileReviewsProps) {
  const fetchPage = useCallback((before?: string) => fetchProfileReviews(ownerId, before), [ownerId]);
  const reviews = useReviewList(`profile:${ownerId}`, fetchPage);
  const opener = useReviewMediaOpener();
  const { sentinelRef } = useInfiniteList(reviews.entries, reviews.entries.length || 1, { hasMore: reviews.hasMore, onLoadMore: reviews.loadMore });

  if (reviews.status === "loading") {
    return <div className="flex flex-col gap-4">{Array.from({ length: 2 }, (_, index) => <div key={index} className="h-40 animate-pulse rounded-xl bg-white/[0.03]" />)}</div>;
  }

  if (reviews.status === "error") return <p className="py-12 text-center text-sm text-neutral-500">{t("social.naoFoiPossivelCarregarAs")}</p>;

  if (reviews.entries.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-neutral-500">
        {isSelf ? t("social.voceAindaNaoEscreveuReviews") : t("social.nenhumaReviewAinda")}
      </p>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      {reviews.entries.map((entry) => <ReviewCard key={entry.review.id} entry={entry} showAuthor={false} onOpenMedia={() => opener.open(entry)} />)}
      {reviews.hasMore && <div ref={sentinelRef} className="h-10" aria-label={t("social.carregandoMaisReviews")} />}
      {opener.sheet}
    </div>
  );
}
