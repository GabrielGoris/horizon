import { useCallback, useEffect, useState } from "react";
import { REVIEW_PAGE_SIZE } from "../../services/reviewService";
import type { ReviewEntry } from "../../services/reviewService/types";

type ReviewListState = {
  entries: ReviewEntry[];
  hasMore: boolean;
  isLoadingMore: boolean;
  key: string;
  status: "error" | "loading" | "ready";
};

export function useReviewList(key: string | null, fetchPage: (before?: string) => Promise<ReviewEntry[]>) {
  const [state, setState] = useState<ReviewListState | null>(null);

  useEffect(() => {
    if (!key) return;

    let isMounted = true;

    fetchPage()
      .then((entries) => {
        if (isMounted) setState({ entries, hasMore: entries.length === REVIEW_PAGE_SIZE, isLoadingMore: false, key, status: "ready" });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar as reviews.", error);
        if (isMounted) setState({ entries: [], hasMore: false, isLoadingMore: false, key, status: "error" });
      });

    return () => {
      isMounted = false;
    };
  }, [fetchPage, key]);

  const current = key && state?.key === key ? state : null;

  const loadMore = useCallback(() => {
    if (!current || !current.hasMore || current.isLoadingMore) return;

    const before = current.entries[current.entries.length - 1]?.review.created_at;
    setState((previous) => previous && previous.key === key ? { ...previous, isLoadingMore: true } : previous);

    fetchPage(before)
      .then((entries) => {
        setState((previous) => previous && previous.key === key
          ? { ...previous, entries: [...previous.entries, ...entries], hasMore: entries.length === REVIEW_PAGE_SIZE, isLoadingMore: false }
          : previous);
      })
      .catch((error) => {
        console.warn("Não foi possível carregar mais reviews.", error);
        setState((previous) => previous && previous.key === key ? { ...previous, hasMore: false, isLoadingMore: false } : previous);
      });
  }, [current, fetchPage, key]);

  return {
    entries: current?.entries ?? [],
    hasMore: current?.hasMore ?? false,
    isLoadingMore: current?.isLoadingMore ?? false,
    loadMore,
    status: current?.status ?? "loading",
  };
}
