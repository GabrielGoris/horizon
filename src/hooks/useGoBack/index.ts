import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

const ROOT_PATHS = new Set(["/", "/animes", "/books", "/discover", "/feed", "/friends", "/games", "/movies", "/profile"]);

export function isRootPath(pathname: string) {
  return ROOT_PATHS.has(pathname) || pathname.startsWith("/c/");
}

export function canGoBackInApp() {
  const state = window.history.state as { idx?: number } | null;
  return (state?.idx ?? 0) > 0;
}

export function useGoBack(fallback = "/") {
  const navigate = useNavigate();

  return useCallback(() => {
    if (canGoBackInApp()) navigate(-1);
    else navigate(fallback, { replace: true });
  }, [fallback, navigate]);
}
