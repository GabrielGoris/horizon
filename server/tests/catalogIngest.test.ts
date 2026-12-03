import assert from "node:assert/strict";
import test from "node:test";
import { extractCatalogWorks } from "../catalogIngest.ts";

test("extrai filmes e séries das buscas do TMDB", () => {
  const payload = JSON.stringify({ results: [
    { id: 1, media_type: "movie", title: "Duna: Parte Dois", original_title: "Dune: Part Two", release_date: "2024-02-29", genre_ids: [878], popularity: 90 },
    { id: 2, media_type: "tv", name: "Frieren", first_air_date: "2023-09-29", genre_ids: [16], popularity: 40 },
    { id: 3, media_type: "person", name: "Alguém" },
  ] });
  const rows = extractCatalogWorks("tmdb", "search/multi?query=duna", payload);

  assert.deepEqual(rows.map((row) => [row.source_id, row.search_text, row.release_year, row.is_animation]), [
    ["movie:1", "duna parte dois dune part two", 2024, false],
    ["tv:2", "frieren", 2023, true],
  ]);
});

test("usa o tipo da rota no discover e nos detalhes", () => {
  const discover = extractCatalogWorks("tmdb", "discover/tv?with_genres=16", JSON.stringify({ results: [{ id: 9, name: "Mushishi", genre_ids: [16] }] }));
  assert.equal(discover[0].source_id, "tv:9");
  assert.equal(discover[0].data.media_type, "tv");

  const details = extractCatalogWorks("tmdb", "movie/5?append_to_response=credits", JSON.stringify({ id: 5, title: "Filme", genres: [{ id: 16 }], credits: { crew: [] } }));
  assert.equal(details[0].is_animation, true);
  assert.equal("credits" in details[0].data, false);
});

test("extrai jogos do IGDB", () => {
  const rows = extractCatalogWorks("igdb", "games", JSON.stringify([{ id: 7, name: "Hollow Knight", first_release_date: 1487721600, total_rating_count: 900 }, { id: 8 }]));
  assert.deepEqual(rows.map((row) => [row.source_id, row.release_year, row.popularity]), [["7", 2017, 900]]);
});
