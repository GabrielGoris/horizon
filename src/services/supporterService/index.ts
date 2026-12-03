import { Capacitor } from "@capacitor/core";
import { supabase } from "../../lib/supabase";
import type { SupporterEntitlement, SupporterPackage, SupporterPackageKind, SupporterStoreAvailability } from "./types";

const ENTITLEMENT_ID = import.meta.env.VITE_REVENUECAT_ENTITLEMENT_ID || "supporter";
const ANDROID_KEY = import.meta.env.VITE_REVENUECAT_ANDROID_KEY as string | undefined;
const WEB_KEY = import.meta.env.VITE_REVENUECAT_WEB_KEY as string | undefined;

let nativeUserId: string | null = null;
let webInstance: { purchases: import("@revenuecat/purchases-js").Purchases; userId: string } | null = null;

function getPackageKind(identifier: string): SupporterPackageKind {
  if (identifier === "$rc_annual") return "annual";
  if (identifier === "$rc_lifetime") return "lifetime";
  return "other";
}

export function getSupporterStoreAvailability(): SupporterStoreAvailability {
  if (Capacitor.getPlatform() === "android") return ANDROID_KEY ? "android" : "unavailable";
  return WEB_KEY ? "web" : "unavailable";
}

export function isActiveEntitlement(entitlement: SupporterEntitlement | null) {
  return Boolean(entitlement && (!entitlement.expires_at || new Date(entitlement.expires_at).getTime() > Date.now()));
}

export async function fetchMyEntitlement(): Promise<SupporterEntitlement | null> {
  const { data, error } = await supabase
    .from("supporter_entitlements")
    .select("plan, expires_at, store, product_id")
    .maybeSingle();

  if (error) throw error;

  return data as SupporterEntitlement | null;
}

async function getNativePurchases(userId: string) {
  const { Purchases } = await import("@revenuecat/purchases-capacitor");

  if (!nativeUserId) {
    await Purchases.configure({ apiKey: ANDROID_KEY ?? "", appUserID: userId });
    nativeUserId = userId;
  } else if (nativeUserId !== userId) {
    await Purchases.logIn({ appUserID: userId });
    nativeUserId = userId;
  }

  return Purchases;
}

async function getWebPurchases(userId: string) {
  if (webInstance?.userId === userId) return webInstance.purchases;

  const { Purchases } = await import("@revenuecat/purchases-js");
  const purchases = Purchases.configure({ apiKey: WEB_KEY ?? "", appUserId: userId });
  webInstance = { purchases, userId };
  return purchases;
}

function isCancelled(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const record = error as { code?: unknown; errorCode?: unknown; userCancelled?: unknown; message?: unknown };
  return record.userCancelled === true
    || record.code === "1"
    || record.code === 1
    || record.errorCode === 1
    || (typeof record.message === "string" && /cancel/i.test(record.message));
}

export async function loadSupporterPackages(userId: string): Promise<SupporterPackage[]> {
  const availability = getSupporterStoreAvailability();

  if (availability === "android") {
    const Purchases = await getNativePurchases(userId);
    const offerings = await Purchases.getOfferings();

    return (offerings.current?.availablePackages ?? []).map((aPackage) => ({
      id: aPackage.identifier,
      kind: getPackageKind(aPackage.identifier),
      price: aPackage.product.priceString,
      purchase: async () => {
        try {
          const { customerInfo } = await Purchases.purchasePackage({ aPackage });
          return Boolean(customerInfo.entitlements.active[ENTITLEMENT_ID]);
        } catch (error) {
          if (isCancelled(error)) return false;
          throw error;
        }
      },
      title: aPackage.product.title,
    }));
  }

  if (availability === "web") {
    const purchases = await getWebPurchases(userId);
    const offerings = await purchases.getOfferings();

    return (offerings.current?.availablePackages ?? []).map((rcPackage) => ({
      id: rcPackage.identifier,
      kind: getPackageKind(rcPackage.identifier),
      price: rcPackage.webBillingProduct.currentPrice.formattedPrice,
      purchase: async () => {
        try {
          const { customerInfo } = await purchases.purchase({ rcPackage });
          return Boolean(customerInfo.entitlements.active[ENTITLEMENT_ID]);
        } catch (error) {
          if (isCancelled(error)) return false;
          throw error;
        }
      },
      title: rcPackage.webBillingProduct.title,
    }));
  }

  return [];
}

export async function restoreSupporterPurchases(userId: string) {
  if (getSupporterStoreAvailability() !== "android") return false;

  const Purchases = await getNativePurchases(userId);
  const { customerInfo } = await Purchases.restorePurchases();
  return Boolean(customerInfo.entitlements.active[ENTITLEMENT_ID]);
}
