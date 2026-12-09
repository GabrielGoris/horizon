import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import { readJsonBody, sendJson } from "../server/http.js";
import { getRequestLanguage, serverText } from "../server/i18n.js";
import { isPushMessagingConfigured } from "../server/pushNotifications.js";
import { parseSocialPayload, sendSocialNotification } from "../server/socialNotifications.js";
import { authenticateRequest, getSupabaseServerClients } from "../server/supabaseAdmin.js";

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const language = getRequestLanguage(req);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { ok: false, message: serverText(language, "methodNotAllowed") });
    return;
  }

  const clients = getSupabaseServerClients();
  if (!clients || !isPushMessagingConfigured()) {
    sendJson(res, 503, { ok: false, message: serverText(language, "notificationsUnavailable") });
    return;
  }

  const user = await authenticateRequest(req, clients);
  if (!user) {
    sendJson(res, 401, { ok: false, message: serverText(language, "sessionExpired") });
    return;
  }

  const payload = parseSocialPayload(await readJsonBody<{ event?: unknown; ids?: unknown }>(req));
  if (!payload) {
    sendJson(res, 400, { ok: false, message: serverText(language, "invalidSocialNotification") });
    return;
  }

  try {
    const sent = await sendSocialNotification(clients.adminClient, user.id, payload.event, payload.ids);
    sendJson(res, 200, { ok: true, sent });
  } catch (error) {
    console.error("[push-social] Failed to send notification:", error);
    sendJson(res, 500, { ok: false, message: serverText(language, "notificationSendFailed") });
  }
}
