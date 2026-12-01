import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { refreshPendingFriendRequests, resetPendingFriendRequests } from "../../hooks/usePendingFriendRequests";
import { supabase } from "../../lib/supabase";
import { fetchProfilesByIds } from "../../services/profileService";
import { useToast } from "../ToastProvider/hooks/useToast";
import type { FriendRequestNotifierProps, FriendshipChange } from "./types";

async function getProfileName(userId: string) {
  const [profile] = await fetchProfilesByIds([userId]).catch(() => []);
  return profile ? { label: profile.display_name || `@${profile.username}`, username: profile.username } : null;
}

export function FriendRequestNotifier({ session }: FriendRequestNotifierProps) {
  const { notify } = useToast();
  const navigate = useNavigate();
  const userId = session.user.id;
  const announcedAcceptances = useRef(new Set<string>());

  useEffect(() => {
    void refreshPendingFriendRequests();

    const handleFocus = () => void refreshPendingFriendRequests();
    window.addEventListener("focus", handleFocus);

    const channel = supabase
      .channel(`friendships:${userId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "friendships", filter: `addressee_id=eq.${userId}` }, (payload) => {
        const friendship = payload.new as FriendshipChange;
        void refreshPendingFriendRequests();
        void getProfileName(friendship.requester_id).then((sender) => notify({
          tone: "info",
          title: "Novo pedido de amizade",
          message: `${sender?.label ?? "Alguém"} quer ser seu amigo no Horizon.`,
          action: { label: "Ver pedido", onAction: () => navigate("/friends") },
        }));
      })
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "friendships" }, () => {
        void refreshPendingFriendRequests();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "friendships", filter: `requester_id=eq.${userId}` }, (payload) => {
        const friendship = payload.new as FriendshipChange;
        if (friendship.status !== "accepted" || announcedAcceptances.current.has(friendship.id)) return;
        announcedAcceptances.current.add(friendship.id);

        void getProfileName(friendship.addressee_id).then((friend) => notify({
          tone: "success",
          title: "Pedido aceito",
          message: `${friend?.label ?? "Seu amigo"} aceitou seu pedido de amizade.`,
          action: friend ? { label: "Ver perfil", onAction: () => navigate(`/u/${friend.username}`) } : undefined,
        }));
      })
      .subscribe();

    return () => {
      window.removeEventListener("focus", handleFocus);
      void supabase.removeChannel(channel);
      resetPendingFriendRequests();
    };
  }, [navigate, notify, userId]);

  return null;
}
