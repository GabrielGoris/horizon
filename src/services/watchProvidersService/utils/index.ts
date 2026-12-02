import type { DirectWatchLink, ItunesResult, StreamingAvailabilityOption, WatchOffer, WatchOfferKind, WatchProvider } from "../types";

const SERVICE_ALIASES: Record<string, string> = {
  amazonprimevideo: "primevideo",
  amazonvideo: "primevideo",
  apple: "appletv",
  appletvplus: "appletv",
  disney: "disneyplus",
  googleplaymovies: "googleplay",
  hbo: "hbomax",
  max: "hbomax",
  paramount: "paramountplus",
  prime: "primevideo",
};

const SEARCH_URLS: Record<string, (query: string) => string> = {
  appletv: (query) => `https://tv.apple.com/br/search?term=${query}`,
  crunchyroll: (query) => `https://www.crunchyroll.com/pt-br/search?q=${query}`,
  disneyplus: (query) => `https://www.disneyplus.com/pt-br/search?q=${query}`,
  globoplay: (query) => `https://globoplay.globo.com/busca/?q=${query}`,
  googleplay: (query) => `https://play.google.com/store/search?c=movies&q=${query}`,
  hbomax: (query) => `https://play.hbomax.com/search?q=${query}`,
  mubi: (query) => `https://mubi.com/pt/br/search/films?query=${query}`,
  netflix: (query) => `https://www.netflix.com/search?q=${query}`,
  primevideo: (query) => `https://www.primevideo.com/search?phrase=${query}`,
  youtube: (query) => `https://www.youtube.com/results?search_query=${query}`,
};

const OPTION_KINDS: Record<string, WatchOfferKind> = {
  addon: "subscription",
  buy: "buy",
  free: "free",
  rent: "rent",
  subscription: "subscription",
};

export function getServiceKey(name: string) {
  const key = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\+/g, "plus")
    .replace(/[^a-z0-9]/g, "")
    .replace(/(standard|basic)?withads$/, "");

  if (key.endsWith("amazonchannel")) return "primevideo";
  if (key.endsWith("appletvchannel")) return "appletv";

  return SERVICE_ALIASES[key] ?? key;
}

export function toDirectWatchLinks(options: StreamingAvailabilityOption[] = []): DirectWatchLink[] {
  return options.flatMap((option) => {
    const service = option.service ? SERVICE_ALIASES[option.service.id ?? ""] ?? getServiceKey(option.service.name ?? option.service.id ?? "") : "";
    return option.link && service ? [{ kind: OPTION_KINDS[option.type ?? ""] ?? null, link: option.link, service }] : [];
  });
}

export function getSearchUrl(providerName: string, title: string) {
  const buildUrl = SEARCH_URLS[getServiceKey(providerName)];
  return buildUrl ? buildUrl(encodeURIComponent(title)) : null;
}

export function toWatchOffers(
  providers: WatchProvider[],
  kind: WatchOfferKind,
  directLinks: DirectWatchLink[],
  title: string,
  fallbackUrl: string | null,
): WatchOffer[] {
  return providers.map((provider) => {
    const service = getServiceKey(provider.provider_name);
    const sameService = directLinks.filter((link) => link.service === service);
    const direct = sameService.find((link) => link.kind === kind) ?? sameService[0];

    if (direct) return { ...provider, isDirect: true, url: direct.link };

    return { ...provider, isDirect: false, url: getSearchUrl(provider.provider_name, title) ?? fallbackUrl };
  });
}

function normalizeName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function pickItunesLink(results: ItunesResult[], title: string, releaseYear?: string) {
  const normalizedTitle = normalizeName(title);
  const year = Number(String(releaseYear ?? "").slice(0, 4));
  const matches = results
    .map((result) => ({
      name: normalizeName(result.trackName ?? result.collectionName ?? ""),
      url: result.trackViewUrl ?? result.collectionViewUrl ?? "",
      year: Number((result.releaseDate ?? "").slice(0, 4)),
    }))
    .filter((result) => result.url && normalizedTitle && (result.name === normalizedTitle || result.name.startsWith(`${normalizedTitle} `)));
  const byYear = year > 0 ? matches.find((result) => Math.abs(result.year - year) <= 1) : undefined;

  return (byYear ?? (year > 0 ? undefined : matches[0]))?.url ?? null;
}
