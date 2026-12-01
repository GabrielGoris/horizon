import { useCallback, useEffect, useState } from "react";
import { fetchCustomWishlist } from "../../../../services/customLibraryService";
import type { CustomEntry } from "../../../../types/customLibrary";
import type { UseCustomPriorityEntriesParams } from "../types";

export function useCustomPriorityEntries({ categories, isEnabled }: UseCustomPriorityEntriesParams) {
  const [entries, setEntries] = useState<Map<string, CustomEntry[]>>(() => new Map());
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!isEnabled || categories.length === 0) return;

    let isCurrent = true;

    void Promise.all(
      categories.map(async (category) => [category.id, await fetchCustomWishlist(category.id)] as const),
    )
      .then((results) => {
        if (isCurrent) setEntries(new Map(results));
      })
      .catch((error) => console.warn("Não foi possível carregar as listas de prioridade das categorias principais.", error));

    return () => {
      isCurrent = false;
    };
  }, [categories, isEnabled, version]);

  const refresh = useCallback(() => setVersion((current) => current + 1), []);

  return { entries, refresh };
}
