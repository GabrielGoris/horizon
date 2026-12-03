import { useEffect } from "react";
import { refreshSupporter, resetSupporter, useSupporter } from "../../hooks/useSupporter";
import { applyTheme, getStoredTheme } from "../../utils/theme";

export function SupporterGuard() {
  const { isLoaded, isSupporter } = useSupporter();

  useEffect(() => {
    resetSupporter();
    void refreshSupporter();
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    applyTheme(isSupporter ? getStoredTheme() : "noir");
  }, [isLoaded, isSupporter]);

  return null;
}
