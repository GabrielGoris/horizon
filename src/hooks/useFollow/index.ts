import { useCallback, useEffect, useState } from "react";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { fetchFollowCounts, followUser, unfollowUser } from "../../services/followService";
import type { FollowCounts } from "../../services/followService/types";
import { t } from "../../i18n/index.ts";

export function useFollow(userId: string | null) {
  const { notify } = useToast();
  const [result, setResult] = useState<{ counts: FollowCounts; userId: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;

    let isMounted = true;

    fetchFollowCounts(userId)
      .then((counts) => {
        if (isMounted) setResult({ counts, userId });
      })
      .catch((error) => console.warn("Não foi possível carregar os seguidores.", error));

    return () => {
      isMounted = false;
    };
  }, [userId]);

  const counts = result && result.userId === userId ? result.counts : null;

  const toggle = useCallback(async () => {
    if (!userId || !counts) return;

    setIsBusy(true);
    try {
      if (counts.is_following) await unfollowUser(userId);
      else await followUser(userId);

      setResult({
        counts: { ...counts, followers: counts.followers + (counts.is_following ? -1 : 1), is_following: !counts.is_following },
        userId,
      });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("social.naoFoiPossivelConcluir"), message: error instanceof Error ? error.message : t("social.tenteNovamente") });
    } finally {
      setIsBusy(false);
    }
  }, [counts, notify, userId]);

  return { counts, isBusy, toggle };
}
