import { useEffect, useState } from "react";
import { fetchMyProfile } from "../../services/profileService";
import type { Profile } from "../../services/profileService/types";

export function useMyProfile() {
  const [state, setState] = useState<{ isLoading: boolean; profile: Profile | null }>({ isLoading: true, profile: null });

  useEffect(() => {
    let isMounted = true;

    fetchMyProfile()
      .then((profile) => {
        if (isMounted) setState({ isLoading: false, profile });
      })
      .catch((error) => {
        console.error(error);
        if (isMounted) setState({ isLoading: false, profile: null });
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return state;
}
