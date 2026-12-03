export type Profile = {
  user_id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string | null;
  is_public: boolean;
  is_supporter?: boolean;
  created_at?: string;
  updated_at?: string;
};

export type ProfileSummary = Pick<Profile, "avatar_url" | "display_name" | "user_id" | "username">;

export type ProfileSuggestion = ProfileSummary & {
  bio: string;
  is_public: boolean;
  mutual_count: number;
};

export type ProfileInput = {
  avatarUrl?: string | null;
  bio: string;
  displayName: string;
  isPublic: boolean;
  username: string;
};

export type UploadedAvatar = {
  path: string;
  url: string;
};
