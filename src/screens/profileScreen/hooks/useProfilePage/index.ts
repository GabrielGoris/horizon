import { useCallback, useEffect, useState } from "react";
import { fetchMyProfile, fetchProfileByUsername } from "../../../../services/profileService";
import type { Profile } from "../../../../services/profileService/types";
import type { ProfilePageState } from "../types";

export function useProfilePage(username?: string) {
  const [state, setState] = useState<ProfilePageState>({ profile: null, status: "loading" });

  useEffect(() => {
    let isMounted = true;
    const request = username ? fetchProfileByUsername(username) : fetchMyProfile();

    request
      .then((profile) => {
        if (!isMounted) return;
        if (profile) setState({ profile, status: "ready" });
        else setState({ profile: null, status: username ? "not_found" : "needs_setup" });
      })
      .catch((error) => {
        if (!isMounted) return;
        console.error(error);
        setState({ profile: null, status: "error" });
      });

    return () => {
      isMounted = false;
    };
  }, [username]);

  const replaceProfile = useCallback((profile: Profile) => setState({ profile, status: "ready" }), []);

  return { ...state, replaceProfile };
}
