import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import { sendJson } from "../server/http.js";
import { getRequestLanguage, serverText } from "../server/i18n.js";
import { sendPushMessage } from "../server/pushNotifications.js";
import { authenticateRequest, getSupabaseServerClients } from "../server/supabaseAdmin.js";

if (!process.env.VERCEL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // The local environment may already have loaded the variables.
  }
}

type PushDevice = { token: string };

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const language = getRequestLanguage(req);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { ok: false, message: serverText(language, "methodNotAllowed") });
    return;
  }

  const clients = getSupabaseServerClients();
  if (!clients) {
    sendJson(res, 503, { ok: false, message: serverText(language, "notificationsUnavailable") });
    return;
  }

  const user = await authenticateRequest(req, clients);
  if (!user) {
    sendJson(res, 401, { ok: false, message: serverText(language, "sessionExpired") });
    return;
  }

  const { data: devices, error: devicesError } = await clients.adminClient
    .from("push_devices")
    .select("token")
    .eq("user_id", user.id);

  if (devicesError) {
    console.error("[push-test] Failed to load devices:", devicesError.message);
    sendJson(res, 500, { ok: false, message: serverText(language, "deviceLookupFailed") });
    return;
  }

  const tokens = (devices ?? []).map((device) => (device as PushDevice).token);
  if (tokens.length === 0) {
    sendJson(res, 409, { ok: false, message: serverText(language, "deviceNotRegistered") });
    return;
  }

  const result = await sendPushMessage(tokens, {
    body: serverText(language, "pushTestBody"),
    channelId: "horizon_library",
    route: "/settings/notifications",
    tag: `push-test-${user.id}`,
    title: serverText(language, "pushTestTitle"),
  });

  if (result.invalidTokens.length > 0) {
    const { error } = await clients.adminClient
      .from("push_devices")
      .delete()
      .in("token", result.invalidTokens);

    if (error) console.warn("[push-test] Failed to remove expired tokens:", error.message);
  }

  if (result.sentCount === 0) {
    sendJson(res, 503, { ok: false, message: serverText(language, "pushDeliveryFailed") });
    return;
  }

  sendJson(res, 200, { ok: true });
}
