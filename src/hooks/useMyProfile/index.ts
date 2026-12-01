import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "../../lib/supabase";
import { fetchMyProfile } from "../../services/profileService";
import type { Profile } from "../../services/profileService/types";

type MyProfileState = {
  isLoading: boolean;
  profile: Profile | null;
  userId: string | null;
};

let state: MyProfileState = { isLoading: true, profile: null, userId: null };
let pendingLoad: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(nextState: MyProfileState) {
  state = nextState;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

async function ensureMyProfileLoaded() {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id ?? null;

  if (!userId) {
    setState({ isLoading: false, profile: null, userId: null });
    return;
  }

  if (state.userId === userId && !state.isLoading) return;
  if (pendingLoad) return pendingLoad;

  pendingLoad = fetchMyProfile()
    .then((profile) => setState({ isLoading: false, profile, userId }))
    .catch((error) => {
      console.error(error);
      setState({ isLoading: false, profile: null, userId });
    })
    .finally(() => {
      pendingLoad = null;
    });

  return pendingLoad;
}

export function setMyProfile(profile: Profile) {
  setState({ isLoading: false, profile, userId: profile.user_id });
}

export function useMyProfile() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void ensureMyProfileLoaded();
  }, []);

  return { isLoading: snapshot.isLoading, profile: snapshot.profile };
}
