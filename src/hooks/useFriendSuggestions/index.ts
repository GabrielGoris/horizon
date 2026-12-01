import { useEffect, useState } from "react";
import { fetchFriendSuggestions } from "../../services/profileService";
import type { ProfileSuggestion } from "../../services/profileService/types";

export function useFriendSuggestions(isEnabled = true) {
  const [state, setState] = useState<{ isLoading: boolean; suggestions: ProfileSuggestion[] }>({ isLoading: true, suggestions: [] });

  useEffect(() => {
    if (!isEnabled) return;

    let isMounted = true;

    fetchFriendSuggestions()
      .then((suggestions) => {
        if (isMounted) setState({ isLoading: false, suggestions });
      })
      .catch((error) => {
        console.error("Não foi possível carregar sugestões de amizade.", error);
        if (isMounted) setState({ isLoading: false, suggestions: [] });
      });

    return () => {
      isMounted = false;
    };
  }, [isEnabled]);

  return state;
}
