import { supabase } from "../../lib/supabase";
import type { BookCatalogResult, IgdbGame, TmdbSearchItem } from "../types";

export const LOCAL_RESULTS_ENOUGH = 6;

function normalizeQuery(value: string) {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

async function searchLocal<T>(kind: "igdb" | "tmdb", query: string, animationOnly = false): Promise<T[]> {
  const normalized = normalizeQuery(query);
  if (normalized.length < 2) return [];

  const { data, error } = await supabase.rpc("search_catalog_works", {
    p_animation_only: animationOnly,
    p_kind: kind,
    p_limit: 20,
    p_query: normalized,
  });

  if (error) throw error;

  return (data ?? []) as T[];
}

export function searchLocalTmdb(query: string, animationOnly: boolean) {
  return searchLocal<TmdbSearchItem>("tmdb", query, animationOnly).catch((error) => {
    console.warn("Busca no catálogo local falhou.", error);
    return [];
  });
}

export function searchLocalIgdb(query: string) {
  return searchLocal<IgdbGame>("igdb", query).catch((error) => {
    console.warn("Busca no catálogo local falhou.", error);
    return [];
  });
}

export async function searchLocalBooks(query: string): Promise<BookCatalogResult[]> {
  const normalized = normalizeQuery(query);
  if (normalized.length < 2) return [];

  const { data, error } = await supabase.rpc("search_catalog_books", { p_limit: 20, p_query: normalized });

  if (error) {
    console.warn("Busca de livros no catálogo local falhou.", error);
    return [];
  }

  return ((data ?? []) as BookCatalogResult[]).map((book) => ({ ...book, searchScore: 1_000 }));
}
