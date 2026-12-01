import { useSyncExternalStore } from "react";

export function createCountStore(fetchCount: () => Promise<number>, errorMessage: string) {
  let count = 0;
  const listeners = new Set<() => void>();

  const notify = () => listeners.forEach((listener) => listener());
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };
  const getSnapshot = () => count;

  return {
    async refresh() {
      try {
        count = await fetchCount();
      } catch (error) {
        console.warn(errorMessage, error);
        return;
      }

      notify();
    },
    reset() {
      count = 0;
      notify();
    },
    useCount() {
      return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    },
  };
}
