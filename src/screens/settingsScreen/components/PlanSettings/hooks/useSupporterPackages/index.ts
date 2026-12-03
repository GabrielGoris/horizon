import { useEffect, useState } from "react";
import { getSupporterStoreAvailability, loadSupporterPackages } from "../../../../../../services/supporterService";
import type { SupporterPackagesState } from "../../types";

export function useSupporterPackages(userId: string, enabled: boolean): SupporterPackagesState {
  const availability = getSupporterStoreAvailability();
  const [state, setState] = useState<(SupporterPackagesState & { userId: string }) | null>(null);

  useEffect(() => {
    if (!enabled || availability === "unavailable") return;

    let isMounted = true;

    loadSupporterPackages(userId)
      .then((packages) => {
        if (isMounted) setState({ error: "", packages, status: "ready", userId });
      })
      .catch((error) => {
        console.warn("Não foi possível carregar os planos.", error);
        if (isMounted) setState({ error: error instanceof Error ? error.message : "", packages: [], status: "error", userId });
      });

    return () => {
      isMounted = false;
    };
  }, [availability, enabled, userId]);

  if (availability === "unavailable") return { error: "", packages: [], status: "unavailable" };
  if (!state || state.userId !== userId) return { error: "", packages: [], status: "loading" };

  return state;
}
