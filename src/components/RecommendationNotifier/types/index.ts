import type { Session } from "@supabase/supabase-js";

export type RecommendationNotifierProps = {
  session: Session;
};

export type RecommendationChange = {
  id: string;
  media: { title?: string } | null;
  media_type: string;
  recipient_id: string;
  sender_id: string;
  status: string;
};
