import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../server/http.js";
import { readJsonBody, sendJson } from "../server/http.js";
import { getRequestLanguage, serverText, toServerLanguage } from "../server/i18n.js";
import { authenticateRequest, getSupabaseServerClients } from "../server/supabaseAdmin.js";

if (!process.env.VERCEL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // The local environment may already have loaded the variables.
  }
}

type PushDeviceInput = {
  language?: unknown;
  token?: unknown;
  timezone?: unknown;
};

function getInputValue(value: unknown, maxLength: number) {
  return typeof value === "string" && value.trim().length > 0 && value.length <= maxLength
    ? value.trim()
    : null;
}

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const language = getRequestLanguage(req);
  if (req.method !== "POST" && req.method !== "DELETE") {
    res.setHeader("Allow", "POST, DELETE");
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

  const body = await readJsonBody<PushDeviceInput>(req);
  const token = getInputValue(body?.token, 4_096);
  if (!token) {
    sendJson(res, 400, { ok: false, message: serverText(language, "invalidDevice") });
    return;
  }

  if (req.method === "DELETE") {
    const { error } = await clients.adminClient
      .from("push_devices")
      .delete()
      .eq("user_id", user.id)
      .eq("token", token);

    if (error) {
      console.error("[push-devices] Failed to remove token:", error.message);
      sendJson(res, 500, { ok: false, message: serverText(language, "deviceRemoveFailed") });
      return;
    }

    sendJson(res, 200, { ok: true });
    return;
  }

  const timezone = getInputValue(body?.timezone, 100) ?? "UTC";
  const now = new Date().toISOString();
  const device = {
    last_seen_at: now,
    platform: "android",
    token,
    timezone,
    updated_at: now,
    user_id: user.id,
  };
  const deviceLanguage = typeof body?.language === "string" ? toServerLanguage(body.language) : language;
  let { error } = await clients.adminClient
    .from("push_devices")
    .upsert({ ...device, language: deviceLanguage }, { onConflict: "token" });

  if (error?.code === "PGRST204" || error?.code === "42703") {
    ({ error } = await clients.adminClient.from("push_devices").upsert(device, { onConflict: "token" }));
  }

  if (error) {
    console.error("[push-devices] Failed to save token:", error.message);
    sendJson(res, 500, { ok: false, message: serverText(language, "deviceSaveFailed") });
    return;
  }

  sendJson(res, 200, { ok: true });
}
