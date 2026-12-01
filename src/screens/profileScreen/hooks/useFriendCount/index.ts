import { useEffect, useState } from "react";
import { fetchFriendCount } from "../../../../services/profileService";

export function useFriendCount(userId: string | null) {
  const [result, setResult] = useState<{ count: number; userId: string } | null>(null);

  useEffect(() => {
    if (!userId) return;

    let isCurrent = true;

    fetchFriendCount(userId)
      .then((count) => {
        if (isCurrent) setResult({ count, userId });
      })
      .catch((error) => console.error("Não foi possível contar os amigos.", error));

    return () => {
      isCurrent = false;
    };
  }, [userId]);

  return result && result.userId === userId ? result.count : null;
}
