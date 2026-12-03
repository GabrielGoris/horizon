import { useEffect, useState } from "react";
import { searchAllCatalogs } from "../../services/catalogSearchService";
import type { CatalogSearchGroups } from "../../services/catalogSearchService/types";
import type { MediaType } from "../../types";

const SEARCH_DELAY_MS = 400;

type SearchState = { groups: CatalogSearchGroups | null; key: string; status: "error" | "ready" };

export function useCatalogSearch(query: string, types: MediaType[]) {
  const trimmedQuery = query.trim();
  const key = `${types.join(",")}:${trimmedQuery.toLowerCase()}`;
  const [state, setState] = useState<SearchState | null>(null);

  useEffect(() => {
    if (trimmedQuery.length < 2) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      searchAllCatalogs(trimmedQuery, types, controller.signal)
        .then((groups) => {
          if (!controller.signal.aborted) setState({ groups, key, status: "ready" });
        })
        .catch((error) => {
          if (controller.signal.aborted) return;
          console.warn("Não foi possível buscar nos catálogos.", error);
          setState({ groups: null, key, status: "error" });
        });
    }, SEARCH_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key, trimmedQuery, types]);

  if (trimmedQuery.length < 2) return { groups: null, status: "idle" as const };

  const current = state?.key === key ? state : null;
  return current ? { groups: current.groups, status: current.status } : { groups: null, status: "loading" as const };
}
