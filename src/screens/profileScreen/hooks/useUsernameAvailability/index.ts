import { useEffect, useState } from "react";
import { useDebouncedValue } from "../../../../hooks/useDebouncedValue";
import { isUsernameAvailable, normalizeUsername } from "../../../../services/profileService";
import type { UsernameAvailability } from "../types";

const USERNAME_PATTERN = /^[a-z0-9_.]{3,20}$/;

export function useUsernameAvailability(value: string, currentUsername?: string): UsernameAvailability {
  const username = normalizeUsername(value);
  const debouncedUsername = useDebouncedValue(username, 400);
  const [result, setResult] = useState<{ isAvailable: boolean; username: string } | null>(null);
  const shouldCheck = USERNAME_PATTERN.test(debouncedUsername) && debouncedUsername !== currentUsername;

  useEffect(() => {
    if (!shouldCheck) return;

    let isCurrent = true;

    isUsernameAvailable(debouncedUsername)
      .then((isAvailable) => {
        if (isCurrent) setResult({ isAvailable, username: debouncedUsername });
      })
      .catch((error) => console.error("Não foi possível verificar o nome de usuário.", error));

    return () => {
      isCurrent = false;
    };
  }, [debouncedUsername, shouldCheck]);

  if (!USERNAME_PATTERN.test(username)) return "invalid";
  if (username === currentUsername) return "current";
  if (username !== debouncedUsername || result?.username !== username) return "checking";

  return (result.isAvailable ? "available" : "taken");
}
