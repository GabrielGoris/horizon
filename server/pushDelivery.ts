import type { SupabaseClient } from "@supabase/supabase-js";
import { toServerLanguage, type ServerLanguage } from "./i18n.js";
import { sendPushMessage, type PushMessage } from "./pushNotifications.js";

export type PushDevice = {
  language?: string | null;
  token: string;
  user_id: string;
};

export type LocalizedPushMessage = PushMessage | ((language: ServerLanguage) => PushMessage);

type DeliveryIdentity = {
  kind: string;
  periodStart: string;
  userId: string;
};

export async function loadPushDevices(client: SupabaseClient, userIds?: string[]): Promise<PushDevice[]> {
  const run = (columns: string) => {
    const query = client.from("push_devices").select(columns);
    return userIds ? query.in("user_id", userIds) : query;
  };

  const withLanguage = await run("token, user_id, language");
  if (!withLanguage.error) return (withLanguage.data ?? []) as unknown as PushDevice[];
  if (withLanguage.error.code !== "42703") throw withLanguage.error;

  const fallback = await run("token, user_id");
  if (fallback.error) throw fallback.error;
  return (fallback.data ?? []) as unknown as PushDevice[];
}

export async function removeInvalidTokens(client: SupabaseClient, tokens: string[]) {
  if (!tokens.length) return;

  const { error } = await client.from("push_devices").delete().in("token", tokens);
  if (error) console.warn("[push-delivery] Failed to remove expired tokens:", error.message);
}

export async function sendLocalizedPush(devices: PushDevice[], message: LocalizedPushMessage) {
  const tokensByLanguage = new Map<ServerLanguage, string[]>();

  for (const device of devices) {
    const language = toServerLanguage(device.language);
    tokensByLanguage.set(language, [...(tokensByLanguage.get(language) ?? []), device.token]);
  }

  let sentCount = 0;
  const invalidTokens: string[] = [];

  for (const [language, tokens] of tokensByLanguage) {
    const result = await sendPushMessage(tokens, typeof message === "function" ? message(language) : message);
    sentCount += result.sentCount;
    invalidTokens.push(...result.invalidTokens);
  }

  return { invalidTokens, sentCount };
}

async function reserveDelivery(client: SupabaseClient, delivery: DeliveryIdentity) {
  const { data, error } = await client
    .from("notification_deliveries")
    .upsert({
      kind: delivery.kind,
      period_start: delivery.periodStart,
      user_id: delivery.userId,
    }, { ignoreDuplicates: true, onConflict: "user_id,kind,period_start" })
    .select("id")
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

export async function sendUserPush(client: SupabaseClient, userId: string, message: LocalizedPushMessage) {
  const devices = await loadPushDevices(client, [userId]);
  if (!devices.length) return { sentCount: 0 };

  const result = await sendLocalizedPush(devices, message);
  await removeInvalidTokens(client, result.invalidTokens);

  return { sentCount: result.sentCount };
}

export async function sendUserPushOnce(
  client: SupabaseClient,
  delivery: DeliveryIdentity,
  message: LocalizedPushMessage,
) {
  const devices = await loadPushDevices(client, [delivery.userId]);
  if (!devices.length || !(await reserveDelivery(client, delivery))) return { sentCount: 0 };

  const result = await sendLocalizedPush(devices, message);
  await removeInvalidTokens(client, result.invalidTokens);

  return { sentCount: result.sentCount };
}

export async function sendGlobalPushOnce(
  client: SupabaseClient,
  delivery: Omit<DeliveryIdentity, "userId">,
  message: LocalizedPushMessage,
) {
  const deviceRows = await loadPushDevices(client);
  const userIds = [...new Set(deviceRows.map((device) => device.user_id))];
  const recipients = new Set<string>();

  for (let index = 0; index < userIds.length; index += 500) {
    const rows = userIds.slice(index, index + 500).map((userId) => ({
      kind: delivery.kind,
      period_start: delivery.periodStart,
      user_id: userId,
    }));
    const { data, error } = await client
      .from("notification_deliveries")
      .upsert(rows, { ignoreDuplicates: true, onConflict: "user_id,kind,period_start" })
      .select("user_id");

    if (error) throw error;
    for (const row of data ?? []) recipients.add((row as Pick<PushDevice, "user_id">).user_id);
  }

  const devices = deviceRows.filter((device) => recipients.has(device.user_id));
  if (!devices.length) return { sentCount: 0 };

  const result = await sendLocalizedPush(devices, message);
  await removeInvalidTokens(client, result.invalidTokens);

  return { sentCount: result.sentCount };
}
