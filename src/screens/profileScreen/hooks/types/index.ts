import type { Profile } from "../../../../services/profileService/types";

export type ProfilePageStatus = "loading" | "ready" | "not_found" | "needs_setup" | "error";

export type ProfilePageState = {
  profile: Profile | null;
  status: ProfilePageStatus;
};

export type UseProfileLibraryParams = {
  canView: boolean;
  ownerId: string | null;
};

export type UseProfileCustomListsParams = UseProfileLibraryParams & {
  refreshKey: number;
};

export type UsernameAvailability = "invalid" | "current" | "checking" | "available" | "taken";
