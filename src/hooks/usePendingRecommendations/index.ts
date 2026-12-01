import { useSyncExternalStore } from "react";
import { fetchPendingRecommendationCounts } from "../../services/recommendationService";
import type { PendingRecommendationCounts } from "../../services/recommendationService/types";

let counts: PendingRecommendationCounts = {};
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return counts;
}

export async function refreshPendingRecommendations() {
  try {
    counts = await fetchPendingRecommendationCounts();
  } catch (error) {
    console.warn("Não foi possível atualizar as recomendações.", error);
    return;
  }

  notify();
}

export function resetPendingRecommendations() {
  counts = {};
  notify();
}

export function usePendingRecommendations() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
