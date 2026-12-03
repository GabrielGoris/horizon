import assert from "node:assert/strict";
import test from "node:test";
import { getCatalogCacheTtlSeconds, PERMANENT, trimCatalogPayload } from "../catalogCacheRules.ts";

const DAY = 24 * 60 * 60;

test("dados que não mudam ficam guardados para sempre", () => {
  assert.equal(getCatalogCacheTtlSeconds("tmdb", "movie/550?language=pt-BR"), PERMANENT);
  assert.equal(getCatalogCacheTtlSeconds("tmdb", "tv/95396/recommendations?language=pt-BR"), PERMANENT);
  assert.equal(getCatalogCacheTtlSeconds("steam", "api/appdetails?appids=1"), PERMANENT);
  assert.equal(getCatalogCacheTtlSeconds("google-books", "volumes?q=x"), PERMANENT);
});

test("listas que mudam continuam vencendo", () => {
  assert.equal(getCatalogCacheTtlSeconds("tmdb", "tv/95396/watch/providers"), 3 * DAY);
  assert.equal(getCatalogCacheTtlSeconds("tmdb", "trending/all/week?language=pt-BR"), 6 * 60 * 60);
  assert.equal(getCatalogCacheTtlSeconds("tmdb", "search/multi?query=duna"), 7 * DAY);
  assert.equal(getCatalogCacheTtlSeconds("igdb", "games"), 30 * DAY);
});

test("enxuga os detalhes antes de guardar", () => {
  const tmdb = JSON.stringify({ id: 1, title: "Duna", credits: { cast: [{ name: "Ator" }], crew: [{ id: 2, job: "Director", name: "Denis", department: "Directing" }, { id: 3, job: "Editor", name: "Joe" }] } });
  assert.deepEqual(JSON.parse(trimCatalogPayload("tmdb", "movie/1?append_to_response=credits", tmdb)), { id: 1, title: "Duna", credits: { crew: [{ id: 2, job: "Director", name: "Denis" }] } });

  const steam = JSON.stringify({ 10: { success: true, data: { name: "Jogo", short_description: "Curta", about_the_game: "Longa", screenshots: [1, 2], movies: [3] } } });
  assert.deepEqual(JSON.parse(trimCatalogPayload("steam", "api/appdetails?appids=10", steam)), { 10: { success: true, data: { name: "Jogo", short_description: "Curta" } } });

  assert.equal(trimCatalogPayload("tmdb", "search/multi?query=x", "{\"results\":[]}"), "{\"results\":[]}");
});
