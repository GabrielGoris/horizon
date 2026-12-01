import { fetchPendingRequestCount } from "../../services/friendshipService";
import { createCountStore } from "../../utils/countStore";

const pendingFriendRequests = createCountStore(fetchPendingRequestCount, "Não foi possível atualizar os pedidos de amizade.");

export const refreshPendingFriendRequests = pendingFriendRequests.refresh;
export const resetPendingFriendRequests = pendingFriendRequests.reset;

export function usePendingFriendRequests() {
  return pendingFriendRequests.useCount();
}
