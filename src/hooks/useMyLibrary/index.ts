import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { fetchProfileLibrary } from "../../services/mediaService";
import type { MediaItem } from "../../types";

export function useMyLibrary(enabled: boolean) {
  const [state, setState] = useState<{ items: MediaItem[]; status: "error" | "ready" } | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    supabase.auth.getUser()
      .then(({ data }) => {
        if (!data.user) throw new Error("Usuário não autenticado.");
        return fetchProfileLibrary(data.user.id);
      })
      .then((items) => {
        if (isMounted) setState({ items, status: "ready" });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar sua biblioteca.", error);
        if (isMounted) setState({ items: [], status: "error" });
      });

    return () => {
      isMounted = false;
    };
  }, [enabled]);

  return state ?? { items: [] as MediaItem[], status: "loading" as const };
}
