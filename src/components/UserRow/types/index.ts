import type { ReactNode } from "react";
import type { ProfileSummary } from "../../../services/profileService/types";

export type UserRowProps = {
  actions?: ReactNode;
  profile: ProfileSummary;
  subtitle?: string;
};
