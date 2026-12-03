import { createClient } from "npm:@supabase/supabase-js@2";

const ENTITLEMENT_ID = Deno.env.get("REVENUECAT_ENTITLEMENT_ID") ?? "supporter";
const LIFETIME_PRODUCT_PATTERN = /lifetime|vitalicio/i;

type RevenueCatEntitlement = {
  expires_date: string | null;
  product_identifier: string;
};

type RevenueCatSubscriber = {
  subscriber?: {
    entitlements?: Record<string, RevenueCatEntitlement>;
    non_subscriptions?: Record<string, unknown[]>;
    subscriptions?: Record<string, { store?: string }>;
  };
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" }, status });
}

async function fetchSubscriber(appUserId: string, secretKey: string) {
  const response = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(appUserId)}`, {
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
  });

  if (!response.ok) throw new Error(`RevenueCat respondeu ${response.status}`);

  return await response.json() as RevenueCatSubscriber;
}

Deno.serve(async (request) => {
  const webhookSecret = Deno.env.get("REVENUECAT_WEBHOOK_SECRET");
  const secretKey = Deno.env.get("REVENUECAT_SECRET_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!webhookSecret || !secretKey || !supabaseUrl || !serviceRoleKey) return json(500, { error: "Configuração incompleta." });
  if (request.headers.get("Authorization") !== `Bearer ${webhookSecret}`) return json(401, { error: "Não autorizado." });

  const payload = await request.json().catch(() => null) as { event?: { app_user_id?: string; original_app_user_id?: string } } | null;
  const appUserId = payload?.event?.app_user_id ?? payload?.event?.original_app_user_id;

  if (!appUserId || !/^[0-9a-f-]{36}$/i.test(appUserId)) return json(200, { ignored: true });

  const subscriber = await fetchSubscriber(appUserId, secretKey);
  const entitlement = subscriber.subscriber?.entitlements?.[ENTITLEMENT_ID];
  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

  if (!entitlement) {
    await supabase.from("supporter_entitlements").delete().eq("user_id", appUserId);
    return json(200, { active: false });
  }

  const productId = entitlement.product_identifier;
  const store = subscriber.subscriber?.subscriptions?.[productId]?.store ?? null;
  const isLifetime = !entitlement.expires_date || LIFETIME_PRODUCT_PATTERN.test(productId);
  const { error } = await supabase.from("supporter_entitlements").upsert({
    expires_at: isLifetime ? null : entitlement.expires_date,
    plan: isLifetime ? "lifetime" : "annual",
    product_id: productId,
    store,
    updated_at: new Date().toISOString(),
    user_id: appUserId,
  });

  if (error) return json(500, { error: error.message });

  return json(200, { active: true });
});
