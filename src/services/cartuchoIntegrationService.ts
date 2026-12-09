import { Capacitor, CapacitorHttp } from "@capacitor/core";
import type { Session } from "@supabase/supabase-js";
import { getApiUrl } from "./apiUrl";
import { getLanguage, t } from "../i18n/index.ts";

export type CartuchoConnection = {
  connected_at: string;
  device_name: string | null;
  game_count: number;
  last_synced_at: string | null;
};

type ApiResp<T> = T & { ok: boolean; message?: string };

async function requestCartuchoApi<T>(session: Session, init?: RequestInit) {
  const headers: Record<string, string> = {
    "Accept-Language": getLanguage(),
    Authorization: `Bearer ${session.access_token}`,
  };
  new Headers(init?.headers).forEach((v, k) => {
    headers[k] = v;
  });

  let result: ApiResp<T>;
  let ok: boolean;

  if (Capacitor.isNativePlatform()) {
    const response = await CapacitorHttp.request({
      headers,
      method: init?.method ?? "GET",
      responseType: "json",
      url: getApiUrl("/api/cartucho-library"),
    });
    result = response.data && typeof response.data === "object" ? response.data as ApiResp<T> : { ok: false } as ApiResp<T>;
    ok = response.status >= 200 && response.status < 300;
  } else {
    const response = await fetch(getApiUrl("/api/cartucho-library"), { ...init, headers });
    result = await response.json().catch(() => ({ ok: false })) as ApiResp<T>;
    ok = response.ok;
  }

  if (!ok) throw new Error(result.message ?? t("errors.naoFoiPossivelAcessarA"));
  return result;
}

export async function getCartuchoConnection(session: Session) {
  const res = await requestCartuchoApi<{ connection: CartuchoConnection | null }>(session);
  return res.connection;
}

export async function createCartuchoConnectionToken(session: Session) {
  const res = await requestCartuchoApi<{ token: string; deepLink: string }>(session, { method: "POST" });
  return { token: res.token, deepLink: res.deepLink };
}

export async function disconnectCartucho(session: Session) {
  await requestCartuchoApi<Record<string, never>>(session, { method: "DELETE" });
}
