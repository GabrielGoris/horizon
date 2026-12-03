import { useCallback, useEffect, useState } from "react";
import { getQuickAddKey } from "../../../../hooks/useQuickAdd/utils";
import { fetchFriendsPopularMedia, fetchTrending } from "../../../../services/discoverService";
import type { MediaType } from "../../../../types";
import type { DiscoverListSection } from "../../../discoverScreen/types";
import type { DiscoverListState } from "../../types";

const MAX_TRENDING_PAGES = 5;
const FRIENDS_LIMIT = 50;

function emptyState(key: string): DiscoverListState {
  return { friends: [], hasMore: false, isLoadingMore: false, key, page: 0, status: "loading", trending: [] };
}

export function useDiscoverList(type: MediaType, section: DiscoverListSection) {
  const key = `${type}:${section}`;
  const [state, setState] = useState<DiscoverListState | null>(null);

  useEffect(() => {
    let isMounted = true;

    const request = section === "friends"
      ? fetchFriendsPopularMedia(type, FRIENDS_LIMIT).then((friends) => ({ ...emptyState(key), friends, page: 1, status: "ready" as const }))
      : fetchTrending(type, 1).then((trending) => ({ ...emptyState(key), hasMore: trending.length > 0 && MAX_TRENDING_PAGES > 1, page: 1, status: "ready" as const, trending }));

    request
      .then((nextState) => {
        if (isMounted) setState(nextState);
      })
      .catch((error) => {
        console.warn("Não foi possível carregar a lista.", error);
        if (isMounted) setState({ ...emptyState(key), status: "error" });
      });

    return () => {
      isMounted = false;
    };
  }, [key, section, type]);

  const current = state?.key === key ? state : emptyState(key);

  const loadMore = useCallback(() => {
    if (section !== "trending" || !current.hasMore || current.isLoadingMore) return;

    const nextPage = current.page + 1;
    setState((previous) => previous && previous.key === key ? { ...previous, isLoadingMore: true } : previous);

    fetchTrending(type, nextPage)
      .then((results) => {
        setState((previous) => {
          if (!previous || previous.key !== key) return previous;

          const seen = new Set(previous.trending.map(getQuickAddKey));
          const fresh = results.filter((target) => !seen.has(getQuickAddKey(target)));

          return {
            ...previous,
            hasMore: fresh.length > 0 && nextPage < MAX_TRENDING_PAGES,
            isLoadingMore: false,
            page: nextPage,
            trending: [...previous.trending, ...fresh],
          };
        });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar mais itens.", error);
        setState((previous) => previous && previous.key === key ? { ...previous, hasMore: false, isLoadingMore: false } : previous);
      });
  }, [current.hasMore, current.isLoadingMore, current.page, key, section, type]);

  return { ...current, loadMore };
}
