export type SupporterPlan = "annual" | "lifetime" | "manual";

export type SupporterEntitlement = {
  expires_at: string | null;
  plan: SupporterPlan;
  product_id: string | null;
  store: string | null;
};

export type SupporterPackageKind = "annual" | "lifetime" | "other";

export type SupporterPackage = {
  id: string;
  kind: SupporterPackageKind;
  price: string;
  purchase: () => Promise<boolean>;
  title: string;
};

export type SupporterStoreAvailability = "android" | "unavailable" | "web";
