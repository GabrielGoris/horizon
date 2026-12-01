import { useEffect, useState } from "react";
import { useDebouncedValue } from "../../../../hooks/useDebouncedValue";
import { searchProfiles } from "../../../../services/profileService";
import type { Profile } from "../../../../services/profileService/types";

export function useUserSearch(query: string) {
  const debouncedQuery = useDebouncedValue(query.trim());
  const [results, setResults] = useState<{ profiles: Profile[]; query: string }>({ profiles: [], query: "" });

  useEffect(() => {
    if (debouncedQuery.length < 2) return;

    let isCurrent = true;

    searchProfiles(debouncedQuery)
      .then((profiles) => {
        if (isCurrent) setResults({ profiles, query: debouncedQuery });
      })
      .catch((error) => console.error("Não foi possível buscar usuários.", error));

    return () => {
      isCurrent = false;
    };
  }, [debouncedQuery]);

  const hasQuery = debouncedQuery.length >= 2;

  return {
    hasQuery,
    isSearching: hasQuery && results.query !== debouncedQuery,
    profiles: hasQuery && results.query === debouncedQuery ? results.profiles : [],
  };
}
