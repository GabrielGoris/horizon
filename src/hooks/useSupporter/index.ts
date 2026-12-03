import { useEffect, useSyncExternalStore } from "react";
import { fetchMyEntitlement, isActiveEntitlement } from "../../services/supporterService";
import type { SupporterEntitlement } from "../../services/supporterService/types";

type SupporterState = {
  entitlement: SupporterEntitlement | null;
  isLoaded: boolean;
  pendingUnlock: boolean;
};

let state: SupporterState = { entitlement: null, isLoaded: false, pendingUnlock: false };
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function setState(next: Partial<SupporterState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function resetSupporter() {
  setState({ entitlement: null, isLoaded: false, pendingUnlock: false });
}

export function refreshSupporter() {
  loading = fetchMyEntitlement()
    .then((entitlement) => setState({ entitlement, isLoaded: true, pendingUnlock: state.pendingUnlock && !isActiveEntitlement(entitlement) }))
    .catch((error) => {
      console.warn("Não foi possível carregar o plano de apoiador.", error);
      setState({ isLoaded: true });
    })
    .finally(() => {
      loading = null;
    });

  return loading;
}

export function markSupporterPurchased() {
  setState({ pendingUnlock: true });

  [3000, 8000, 20000].forEach((delay) => window.setTimeout(() => void refreshSupporter(), delay));
}

export function useSupporter() {
  const snapshot = useSyncExternalStore(subscribe, () => state, () => state);

  useEffect(() => {
    if (!snapshot.isLoaded && !loading) void refreshSupporter();
  }, [snapshot.isLoaded]);

  return {
    entitlement: snapshot.entitlement,
    isLoaded: snapshot.isLoaded,
    isSupporter: snapshot.pendingUnlock || isActiveEntitlement(snapshot.entitlement),
  };
}
