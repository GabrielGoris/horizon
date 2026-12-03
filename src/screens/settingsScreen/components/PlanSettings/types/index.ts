import type { SupporterPackage } from "../../../../../services/supporterService/types";

export type PlanSettingsProps = {
  userId: string;
};

export type SupporterPackagesState = {
  error: string;
  packages: SupporterPackage[];
  status: "error" | "loading" | "ready" | "unavailable";
};
