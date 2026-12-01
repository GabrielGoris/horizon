import { useEffect, useState } from "react";
import { fetchProfileLibrary } from "../../../../services/mediaService";
import type { MediaItem } from "../../../../types";
import type { UseProfileLibraryParams } from "../types";

export function useProfileLibrary({ canView, ownerId }: UseProfileLibraryParams) {
  const [library, setLibrary] = useState<{ items: MediaItem[]; ownerId: string | null }>({ items: [], ownerId: null });

  useEffect(() => {
    if (!ownerId || !canView) return;

    let isMounted = true;

    fetchProfileLibrary(ownerId)
      .then((items) => {
        if (isMounted) setLibrary({ items, ownerId });
      })
      .catch((error) => console.error("Não foi possível carregar a biblioteca do perfil.", error));

    return () => {
      isMounted = false;
    };
  }, [canView, ownerId]);

  const isCurrent = canView && library.ownerId === ownerId;

  return {
    isLoading: canView && !isCurrent,
    items: isCurrent ? library.items : [],
  };
}
