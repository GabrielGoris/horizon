import assert from "node:assert/strict";
import test from "node:test";
import { getSearchUrl, getServiceKey, pickItunesLink, toDirectWatchLinks, toWatchOffers } from "../../src/services/watchProvidersService/utils/index.ts";

test("normaliza nomes de serviços do TMDB e da Streaming Availability", () => {
  assert.equal(getServiceKey("Amazon Prime Video"), "primevideo");
  assert.equal(getServiceKey("Disney Plus"), "disneyplus");
  assert.equal(getServiceKey("Disney+"), "disneyplus");
  assert.equal(getServiceKey("Netflix Standard with Ads"), "netflix");
  assert.equal(getServiceKey("Max"), "hbomax");
  assert.equal(getServiceKey("HBO Max"), "hbomax");
  assert.equal(getServiceKey("Apple TV+"), "appletv");
  assert.equal(getServiceKey("Apple TV Plus Amazon Channel"), "primevideo");
  assert.equal(getServiceKey("Paramount Plus Apple TV Channel"), "appletv");
});

test("usa o link direto do mesmo serviço e tipo de oferta", () => {
  const direct = toDirectWatchLinks([
    { link: "https://www.netflix.com/title/81", service: { id: "netflix", name: "Netflix" }, type: "subscription" },
    { link: "https://tv.apple.com/br/movie/rent", service: { id: "apple", name: "Apple TV" }, type: "rent" },
    { link: "https://tv.apple.com/br/movie/buy", service: { id: "apple", name: "Apple TV" }, type: "buy" },
  ]);
  const providers = [
    { logo_path: null, provider_id: 8, provider_name: "Netflix" },
    { logo_path: null, provider_id: 2, provider_name: "Apple TV" },
  ];

  assert.deepEqual(toWatchOffers(providers, "buy", direct, "Duna", null).map((offer) => [offer.url, offer.isDirect]), [
    ["https://www.netflix.com/title/81", true],
    ["https://tv.apple.com/br/movie/buy", true],
  ]);
});

test("cai para a busca do serviço e depois para o link do TMDB", () => {
  const offers = toWatchOffers([
    { logo_path: null, provider_id: 119, provider_name: "Amazon Prime Video" },
    { logo_path: null, provider_id: 999, provider_name: "Serviço Desconhecido" },
  ], "subscription", [], "Duna: Parte Dois", "https://www.themoviedb.org/movie/1/watch");

  assert.equal(offers[0].url, "https://www.primevideo.com/search?phrase=Duna%3A%20Parte%20Dois");
  assert.equal(offers[0].isDirect, false);
  assert.equal(offers[1].url, "https://www.themoviedb.org/movie/1/watch");
  assert.equal(getSearchUrl("Serviço Desconhecido", "Duna"), null);
});

test("escolhe o link da Apple pelo título e ano", () => {
  const results = [
    { releaseDate: "1984-12-14T08:00:00Z", trackName: "Duna", trackViewUrl: "https://itunes.apple.com/br/movie/duna/id1" },
    { releaseDate: "2021-10-21T07:00:00Z", trackName: "Duna", trackViewUrl: "https://itunes.apple.com/br/movie/duna/id2" },
    { releaseDate: "2024-02-29T08:00:00Z", trackName: "Duna: Parte Dois", trackViewUrl: "https://itunes.apple.com/br/movie/duna-parte-dois/id3" },
  ];

  assert.equal(pickItunesLink(results, "Duna", "2021"), "https://itunes.apple.com/br/movie/duna/id2");
  assert.equal(pickItunesLink(results, "Duna: Parte Dois", "2024"), "https://itunes.apple.com/br/movie/duna-parte-dois/id3");
  assert.equal(pickItunesLink(results, "Interestelar", "2014"), null);
  assert.equal(pickItunesLink([{ collectionName: "Frieren, Temporada 1", collectionViewUrl: "https://itunes.apple.com/br/tv-season/frieren/id4", releaseDate: "2023-09-29T07:00:00Z" }], "Frieren", "2023"), "https://itunes.apple.com/br/tv-season/frieren/id4");
});
