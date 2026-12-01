import { useEffect, useState } from "react";
import { fetchProfileCustomLists } from "../../../../services/customLibraryService";
import type { PublicCustomList } from "../../../../types/customLibrary";
import type { UseProfileCustomListsParams } from "../types";

export function useProfileCustomLists({ canView, ownerId, refreshKey }: UseProfileCustomListsParams) {
  const [result, setResult] = useState<{ lists: PublicCustomList[]; ownerId: string | null }>({ lists: [], ownerId: null });

  useEffect(() => {
    if (!ownerId || !canView) return;

    let isMounted = true;

    fetchProfileCustomLists(ownerId)
      .then((lists) => {
        if (isMounted) setResult({ lists, ownerId });
      })
      .catch((error) => console.error("Não foi possível carregar as listas do perfil.", error));

    return () => {
      isMounted = false;
    };
  }, [canView, ownerId, refreshKey]);

  return canView && result.ownerId === ownerId ? result.lists : [];
}
