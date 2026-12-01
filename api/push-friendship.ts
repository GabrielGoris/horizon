import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import { readJsonBody, sendJson } from "../server/http.js";
import { sendUserPush } from "../server/pushDelivery.js";
import { isPushMessagingConfigured } from "../server/pushNotifications.js";
import { authenticateRequest, getSupabaseServerClients } from "../server/supabaseAdmin.js";

type FriendshipPayload = {
  event?: unknown;
  friendshipId?: unknown;
};

type FriendshipRow = {
  addressee_id: string;
  id: string;
  requester_id: string;
  status: string;
};

type ProfileRow = {
  display_name: string;
  username: string;
};

const UUID_PATTERN = /^[0-9a-f-]{36}$/i;

export default async function handler(req: ApiRequest, res: ServerResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { ok: false, message: "Método não permitido." });
    return;
  }

  const clients = getSupabaseServerClients();
  if (!clients || !isPushMessagingConfigured()) {
    sendJson(res, 503, { ok: false, message: "Serviço de notificações indisponível." });
    return;
  }

  const user = await authenticateRequest(req, clients);
  if (!user) {
    sendJson(res, 401, { ok: false, message: "Sua sessão expirou. Entre novamente e tente continuar." });
    return;
  }

  const payload = await readJsonBody<FriendshipPayload>(req);
  const event = payload?.event;
  const friendshipId = typeof payload?.friendshipId === "string" ? payload.friendshipId : "";

  if ((event !== "request" && event !== "accepted") || !UUID_PATTERN.test(friendshipId)) {
    sendJson(res, 400, { ok: false, message: "Notificação de amizade inválida." });
    return;
  }

  const isRequest = event === "request";
  const notifiedColumn = isRequest ? "request_notified_at" : "accepted_notified_at";
  const { data: friendship, error: claimError } = await clients.adminClient
    .from("friendships")
    .update({ [notifiedColumn]: new Date().toISOString() })
    .eq("id", friendshipId)
    .eq(isRequest ? "requester_id" : "addressee_id", user.id)
    .eq("status", isRequest ? "pending" : "accepted")
    .is(notifiedColumn, null)
    .select("id, requester_id, addressee_id, status")
    .maybeSingle();

  if (claimError) {
    console.error("[push-friendship] Failed to claim notification:", claimError);
    sendJson(res, 500, { ok: false, message: "Não foi possível enviar a notificação de amizade." });
    return;
  }

  if (!friendship) {
    sendJson(res, 200, { ok: true, sent: 0 });
    return;
  }

  const row = friendship as FriendshipRow;
  const recipientId = isRequest ? row.addressee_id : row.requester_id;
  const { data: senderProfile } = await clients.adminClient
    .from("profiles")
    .select("username, display_name")
    .eq("user_id", user.id)
    .maybeSingle();
  const sender = senderProfile as ProfileRow | null;
  const senderName = sender ? sender.display_name || `@${sender.username}` : "Alguém";

  try {
    const result = await sendUserPush(clients.adminClient, recipientId, {
      body: isRequest
        ? `${senderName} quer ser seu amigo no Horizon.`
        : `${senderName} aceitou seu pedido de amizade.`,
      channelId: "horizon_social",
      route: isRequest || !sender ? "/friends" : `/u/${sender.username}`,
      tag: `friendship-${event}-${row.id}`,
      title: isRequest ? "Novo pedido de amizade" : "Pedido de amizade aceito",
    });

    sendJson(res, 200, { ok: true, sent: result.sentCount });
  } catch (error) {
    console.error("[push-friendship] Failed to send notification:", error);
    sendJson(res, 500, { ok: false, message: "Não foi possível enviar a notificação de amizade." });
  }
}
