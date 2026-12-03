import { useEffect, useState } from "react";
import { fetchFriendsPopularMedia, fetchTrending } from "../../../../services/discoverService";
import type { MediaType } from "../../../../types";
import type { DiscoverData } from "../../types";

type DiscoverState = DiscoverData & { type: MediaType };

const loadingData: DiscoverData = {
  friends: { items: [], status: "loading" },
  trending: { items: [], status: "loading" },
};

export function useDiscoverData(type: MediaType): DiscoverData {
  const [state, setState] = useState<DiscoverState | null>(null);

  useEffect(() => {
    let isMounted = true;
    const update = (patch: Partial<DiscoverData>) => {
      if (!isMounted) return;
      setState((current) => ({ ...(current?.type === type ? current : { ...loadingData, type }), ...patch }));
    };

    fetchFriendsPopularMedia(type)
      .then((items) => update({ friends: { items, status: "ready" } }))
      .catch((error) => {
        console.warn("Não foi possível carregar o que seus amigos estão vendo.", error);
        update({ friends: { items: [], status: "error" } });
      });

    fetchTrending(type)
      .then((items) => update({ trending: { items, status: "ready" } }))
      .catch((error) => {
        console.warn("Não foi possível carregar os destaques.", error);
        update({ trending: { items: [], status: "error" } });
      });

    return () => {
      isMounted = false;
    };
  }, [type]);

  return state?.type === type ? state : loadingData;
}
