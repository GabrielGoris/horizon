import type { WatchOffer, WatchSource } from "../../../services/watchProvidersService/types";

export type WatchProvidersProps = {
  className?: string;
  source: WatchSource;
};

export type ProviderGroupProps = {
  label: string;
  offers: WatchOffer[];
};
