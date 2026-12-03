import type { MediaType } from "../../types";
import { searchBooks } from "../bookCatalogService";
import { searchGames } from "../gameCatalogService";
import { searchAnimes, searchMovies } from "../movieCatalogService";
import type { CatalogSearchGroups } from "./types";

const RESULTS_PER_TYPE = 8;

function settled<T>(promise: Promise<T[]>) {
  return promise.catch((error) => {
    if (!(error instanceof Error && error.name === "AbortError")) console.warn("Busca no catálogo falhou.", error);
    return [] as T[];
  });
}

export async function searchAllCatalogs(query: string, types: MediaType[], signal?: AbortSignal): Promise<CatalogSearchGroups> {
  const wants = (type: MediaType) => types.includes(type);
  const [animes, movies, games, books] = await Promise.all([
    wants("animes") || wants("movies") ? settled(searchAnimes(query, signal)) : Promise.resolve([]),
    wants("movies") ? settled(searchMovies(query, signal)) : Promise.resolve([]),
    wants("games") ? settled(searchGames(query, signal)) : Promise.resolve([]),
    wants("books") ? settled(searchBooks(query, signal)) : Promise.resolve([]),
  ]);
  const animeKeys = new Set(animes.map((anime) => `${anime.mediaType}:${anime.id}`));

  return {
    animes: wants("animes") ? animes.slice(0, RESULTS_PER_TYPE).map((result) => ({ kind: "movie", result })) : [],
    books: books.slice(0, RESULTS_PER_TYPE).map((result) => ({ kind: "book", result })),
    games: games.slice(0, RESULTS_PER_TYPE).map((result) => ({ kind: "game", result })),
    movies: movies
      .filter((movie) => !animeKeys.has(`${movie.mediaType}:${movie.id}`))
      .slice(0, RESULTS_PER_TYPE)
      .map((result) => ({ kind: "movie", result })),
  };
}
