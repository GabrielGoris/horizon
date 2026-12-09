import { useEffect, useRef, useState } from "react";
import { fetchHorizonRating, getHorizonRatingKey, invalidateHorizonRating, type HorizonRating, type HorizonRatingTarget } from "../../services/horizonRatingService";

export function useHorizonRating(target: HorizonRatingTarget, refreshKey?: unknown) {
  const key = getHorizonRatingKey(target);
  const [state, setState] = useState<{ key: string; rating: HorizonRating | null } | null>(null);
  const lastRefreshKey = useRef(refreshKey);
  const { releaseYear, title, type } = target;

  useEffect(() => {
    let isActive = true;

    if (lastRefreshKey.current !== refreshKey) {
      lastRefreshKey.current = refreshKey;
      invalidateHorizonRating({ releaseYear, title, type });
    }

    void fetchHorizonRating({ releaseYear, title, type }).then((rating) => {
      if (isActive) setState({ key, rating });
    });

    return () => {
      isActive = false;
    };
  }, [key, refreshKey, releaseYear, title, type]);

  return state?.key === key ? state.rating : null;
}
