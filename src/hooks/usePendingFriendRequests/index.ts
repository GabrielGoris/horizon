import { useSyncExternalStore } from "react";
import { fetchPendingRequestCount } from "../../services/friendshipService";

let pendingCount = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return pendingCount;
}

export async function refreshPendingFriendRequests() {
  try {
    pendingCount = await fetchPendingRequestCount();
  } catch (error) {
    console.warn("Não foi possível atualizar os pedidos de amizade.", error);
    return;
  }

  listeners.forEach((listener) => listener());
}

export function resetPendingFriendRequests() {
  pendingCount = 0;
  listeners.forEach((listener) => listener());
}

export function usePendingFriendRequests() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
