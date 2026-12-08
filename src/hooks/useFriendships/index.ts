import { useCallback, useEffect, useMemo, useState } from "react";
import { useToast } from "../../components/ToastProvider/hooks/useToast";
import { supabase } from "../../lib/supabase";
import { acceptFriendRequest, fetchFriendships, notifyFriendshipEvent, removeFriendship, sendFriendRequest } from "../../services/friendshipService";
import { refreshPendingFriendRequests, usePendingFriendRequests } from "../usePendingFriendRequests";
import type { FriendshipRelation, FriendshipWithProfile } from "../../services/friendshipService/types";
import { t } from "../../i18n/index.ts";

export function useFriendships() {
  const { notify } = useToast();
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [friendships, setFriendships] = useState<FriendshipWithProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const pendingCount = usePendingFriendRequests();

  const refresh = useCallback(async () => {
    setFriendships(await fetchFriendships());
  }, []);

  useEffect(() => {
    let isMounted = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (isMounted) setCurrentUserId(data.session?.user.id ?? null);
    });

    fetchFriendships()
      .then((nextFriendships) => {
        if (isMounted) setFriendships(nextFriendships);
      })
      .catch((error) => {
        console.error(error);
        if (isMounted) notify({ tone: "error", title: t("social.amigosIndisponiveis"), message: t("social.naoFoiPossivelCarregarSuas") });
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [notify, pendingCount]);

  const byUserId = useMemo(
    () => new Map(friendships.map((friendship) => [friendship.profile.user_id, friendship])),
    [friendships],
  );

  const getRelation = useCallback((userId: string): FriendshipRelation => {
    if (userId === currentUserId) return "self";
    return byUserId.get(userId)?.relation ?? "none";
  }, [byUserId, currentUserId]);

  const runAction = useCallback(async (userId: string, action: () => Promise<void>, successMessage: string) => {
    setBusyUserId(userId);
    try {
      await action();
      await Promise.all([refresh(), refreshPendingFriendRequests()]);
      notify({ tone: "success", title: t("social.amizades"), message: successMessage });
    } catch (error) {
      console.error(error);
      notify({ tone: "error", title: t("social.acaoNaoConcluida"), message: error instanceof Error ? error.message : t("social.tenteNovamente") });
    } finally {
      setBusyUserId(null);
    }
  }, [notify, refresh]);

  const sendRequest = useCallback((userId: string) => runAction(userId, async () => {
    const friendshipId = await sendFriendRequest(userId);
    void notifyFriendshipEvent(friendshipId, "request").catch((error) => console.warn("Não foi possível notificar o pedido de amizade.", error));
  }, t("social.friendRequestSent")), [runAction]);

  const acceptRequest = useCallback((userId: string) => {
    const friendship = byUserId.get(userId);
    if (!friendship) return Promise.resolve();
    return runAction(userId, async () => {
      await acceptFriendRequest(friendship.id);
      void notifyFriendshipEvent(friendship.id, "accepted").catch((error) => console.warn("Não foi possível notificar a amizade aceita.", error));
    }, t("social.nowFriends"));
  }, [byUserId, runAction]);

  const removeRelation = useCallback((userId: string) => {
    const friendship = byUserId.get(userId);
    if (!friendship) return Promise.resolve();
    const message = friendship.relation === "friends" ? t("social.amizadeDesfeita") : t("social.pedidoRemovido");
    return runAction(userId, () => removeFriendship(friendship.id), message);
  }, [byUserId, runAction]);

  return {
    acceptRequest,
    busyUserId,
    friends: friendships.filter((friendship) => friendship.relation === "friends"),
    getRelation,
    isLoading,
    receivedRequests: friendships.filter((friendship) => friendship.relation === "pending_received"),
    removeRelation,
    sendRequest,
    sentRequests: friendships.filter((friendship) => friendship.relation === "pending_sent"),
  };
}

export type FriendshipsState = ReturnType<typeof useFriendships>;
