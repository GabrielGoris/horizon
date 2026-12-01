import type { Session } from "@supabase/supabase-js";

export type FriendRequestNotifierProps = {
  session: Session;
};

export type FriendshipChange = {
  addressee_id: string;
  id: string;
  requester_id: string;
  status: string;
};
