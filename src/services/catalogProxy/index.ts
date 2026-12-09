import { getApiUrl } from "../apiUrl";
import { supabase } from "../../lib/supabase";
import { getLanguage, t } from "../../i18n/index.ts";

export type CatalogProxyService = "book-cover" | "books" | "brasil-api" | "goodreads" | "google-books" | "hltb" | "igdb" | "itunes" | "letterboxd" | "myanimelist" | "steam" | "streaming-availability" | "tmdb" | "youtube";

type CatalogRequestOptions = Omit<RequestInit, "signal"> & {
  searchParams?: URLSearchParams;
  signal?: AbortSignal;
  timeoutMs?: number;
};

export function getCatalogProxyUrl(service: CatalogProxyService, endpoint: string, searchParams?: URLSearchParams) {
  const query = searchParams?.toString();
  const endpointWithQuery = `${endpoint}${query ? `?${query}` : ""}`;
  return `${getApiUrl("/api/catalog-proxy")}?${new URLSearchParams({
    service,
    endpoint: endpointWithQuery,
  }).toString()}`;
}

function getResponseMessage(content: string) {
  try {
    const parsed = JSON.parse(content) as { message?: unknown };

    return typeof parsed.message === "string" ? parsed.message : content;
  } catch {
    return content;
  }
}

export async function requestCatalogText(service: CatalogProxyService, endpoint: string, options: CatalogRequestOptions = {}) {
  return requestCatalogRaw(service, endpoint, options);
}

export async function requestCatalog<T>(service: CatalogProxyService, endpoint: string, options: CatalogRequestOptions = {}) {
  const content = await requestCatalogRaw(service, endpoint, options);

  try {
    return JSON.parse(content) as T;
  } catch {
    throw new Error(
      content.trimStart().startsWith("<")
        ? t("errors.oProxyLocalDoCatalogo")
        : t("errors.oCatalogoRetornouUmaResposta")
    );
  }
}

async function requestCatalogRaw(
  service: CatalogProxyService,
  endpoint: string,
  options: CatalogRequestOptions = {}
) {
  const {
    searchParams,
    signal,
    timeoutMs = 12_000,
    ...requestInit
  } = options;
  const controller = new AbortController();
  let timedOut = false;
  const abortRequest = () => controller.abort();
  const timeout = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  if (signal?.aborted) {
    controller.abort();
  } else {
    signal?.addEventListener("abort", abortRequest, { once: true });
  }

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData.session?.access_token;

    if (!accessToken) throw new Error(t("errors.entreNaSuaContaPara"));

    const headers = new Headers(requestInit.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    headers.set("Accept-Language", getLanguage());

    const response = await fetch(getCatalogProxyUrl(service, endpoint, searchParams), {
      ...requestInit,
      headers,
      signal: controller.signal,
    });
    const content = await response.text();

    if (!response.ok) {
      throw new Error(getResponseMessage(content) || t("errors.naoFoiPossivelConsultarO"));
    }

    return content;
  } catch (error) {
    if (timedOut) {
      throw new Error(t("errors.oCatalogoDemorouDemaisPara"), { cause: error });
    }

    throw error;
  } finally {
    window.clearTimeout(timeout);
    signal?.removeEventListener("abort", abortRequest);
  }
}
