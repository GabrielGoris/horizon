import assert from "node:assert/strict";
import test from "node:test";
import { parseSharedContent } from "../../src/services/shareTargetService/utils/index.ts";

test("reconhece links com ID do TMDB, IMDb e Steam", () => {
  assert.deepEqual(parseSharedContent("https://www.themoviedb.org/tv/95396-severance"), { id: 95396, kind: "tmdb", mediaType: "tv" });
  assert.deepEqual(parseSharedContent("Olha esse https://m.imdb.com/title/tt0137523/?ref_=ext_shr"), { imdbId: "tt0137523", kind: "imdb" });
  assert.deepEqual(parseSharedContent("https://store.steampowered.com/app/1091500/Cyberpunk_2077/"), { appId: 1091500, kind: "steam" });
});

test("usa o nome do link quando não há ID compatível", () => {
  assert.deepEqual(parseSharedContent("https://myanimelist.net/anime/5114/Fullmetal_Alchemist__Brotherhood"), { kind: "search", query: "Fullmetal Alchemist Brotherhood", type: "animes" });
  assert.deepEqual(parseSharedContent("https://letterboxd.com/film/past-lives/"), { kind: "search", query: "past lives", type: "movies" });
  assert.deepEqual(parseSharedContent("https://www.goodreads.com/book/show/5907.The_Hobbit"), { kind: "search", query: "The Hobbit", type: "books" });
});

test("pega o título entre aspas em textos de apps de streaming", () => {
  assert.deepEqual(
    parseSharedContent("Assista “Round 6” na Netflix: https://www.netflix.com/title/81040344"),
    { kind: "search", query: "Round 6", type: "movies" },
  );
  assert.deepEqual(parseSharedContent("Frieren"), { kind: "search", query: "Frieren", type: null });
  assert.equal(parseSharedContent("https://boxd.it/abc"), null);
});
