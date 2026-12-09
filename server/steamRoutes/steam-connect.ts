import type { ServerResponse } from "node:http";
import type { ApiRequest } from "../http.js";
import { getRequestOrigin, sendJson } from "../http.js";
import { getRequestLanguage, serverText } from "../i18n.js";
import { authenticateRequest, getSupabaseServerClients } from "../supabaseAdmin.js";
import { createOauthState, getSteamApiKey, getSteamAuthorizationUrl } from "../steam.js";

if (!process.env.VERCEL) {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // The local environment may already be loaded.
  }
}

export default async function handler(req: ApiRequest, res: ServerResponse) {
  const language = getRequestLanguage(req);
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    sendJson(res, 405, { ok: false, message: serverText(language, "methodNotAllowed") });
    return;
  }

  const clients = getSupabaseServerClients();

  if (!clients || !getSteamApiKey()) {
    console.error("[steam-connect] Missing server credentials.");
    sendJson(res, 500, { ok: false, message: serverText(language, "steamUnavailable") });
    return;
  }

  const user = await authenticateRequest(req, clients);

  if (!user) {
    sendJson(res, 401, { ok: false, message: serverText(language, "sessionExpired") });
    return;
  }

  const state = createOauthState();
  const { error } = await clients.adminClient.from("steam_oauth_states").insert({
    state_hash: state.hash,
    user_id: user.id,
    expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
  });

  if (error) {
    console.error("[steam-connect] Failed to persist OAuth state:", error.message);
    sendJson(res, 500, { ok: false, message: serverText(language, "steamConnectFailed") });
    return;
  }

  const origin = getRequestOrigin(req);
  const callbackUrl = new URL("/api/steam-callback", origin);

  callbackUrl.searchParams.set("state", state.value);

  sendJson(res, 200, {
    ok: true,
    authorizationUrl: getSteamAuthorizationUrl(callbackUrl.toString(), origin),
  });
}
