import { supabase } from "../../lib/supabase";
import type { MediaItem, MediaType } from "../../types";
import type { PriorityItem, PriorityPreview, WishlistPositionUpdate, WishlistPreview } from "./types";
import { t } from "../../i18n/index.ts";

export const WISHLIST_LIMIT = 10;

async function saveWishlistPositions(updates: WishlistPositionUpdate[]) {
  const { error } = await supabase.rpc("set_wishlist_positions", {
    p_updates: updates,
  });

  if (error) throw error;
}

function getWishlistPosition(item: PriorityItem) {
  if (item.wishlist_position === null || item.wishlist_position === undefined || item.wishlist_position === "") return null;

  const position = Number(item.wishlist_position);

  return Number.isFinite(position) ? position : null;
}

function normalizeWishlistPosition(position: number) {
  if (!Number.isFinite(position)) return 1;

  return Math.min(WISHLIST_LIMIT, Math.max(1, Math.round(position)));
}

async function getCurrentUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error(t("errors.usuarioNaoAutenticado"));
  }

  return data.user.id;
}

export function getPriorityItems<T extends PriorityItem>(collection: T[]) {
  return collection
    .filter((item) => getWishlistPosition(item) !== null)
    .sort((firstItem, secondItem) => Number(firstItem.wishlist_position) - Number(secondItem.wishlist_position));
}

export function getWishlistItems(collection: MediaItem[], mediaType: MediaType) {
  return getPriorityItems(collection.filter((item) => item.type === mediaType));
}

export function buildPriorityPreview<T extends PriorityItem>(
  collection: T[],
  item: T,
  position: number
): PriorityPreview<T> {
  const targetPosition = normalizeWishlistPosition(position);
  const currentWishlist = getPriorityItems(collection).filter((wishlistItem) => wishlistItem.id !== item.id);
  const nextWishlist = [...currentWishlist];

  nextWishlist.splice(targetPosition - 1, 0, item);

  return {
    items: nextWishlist.slice(0, WISHLIST_LIMIT),
    removedItem: nextWishlist[WISHLIST_LIMIT],
    targetPosition,
  };
}

export function buildWishlistPreview(
  collection: MediaItem[],
  item: MediaItem,
  position: number
): WishlistPreview {
  return buildPriorityPreview(collection.filter((wishlistItem) => wishlistItem.type === item.type), item, position);
}

export function getPreviewUpdates<T extends PriorityItem>(preview: PriorityPreview<T>) {
  const now = new Date().toISOString();
  const updates: WishlistPositionUpdate[] = preview.items.map((item, index) => ({
    id: item.id,
    position: index + 1,
    added_at: item.wishlist_added_at ?? now,
  }));

  if (preview.removedItem) {
    updates.push({
      id: preview.removedItem.id,
      position: null,
      added_at: null,
    });
  }

  return updates;
}

export function getRemovalUpdates<T extends PriorityItem>(collection: T[], item: T) {
  const updates: WishlistPositionUpdate[] = getPriorityItems(collection)
    .filter((wishlistItem) => wishlistItem.id !== item.id)
    .map((wishlistItem, index) => ({
      id: wishlistItem.id,
      position: index + 1,
    }));

  updates.push({ id: item.id, position: null, added_at: null });
  return updates;
}

export function withRemovedUpdates<T extends PriorityItem>(
  preview: PriorityPreview<T>,
  removedIds: string[] = []
): WishlistPositionUpdate[] {
  const updates = getPreviewUpdates(preview);
  const handled = new Set(updates.map((u) => u.id));

  for (const id of removedIds) {
    if (!handled.has(id)) {
      updates.push({ id, position: null, added_at: null });
      handled.add(id);
    }
  }

  return updates;
}

export async function saveWishlistPreview(preview: WishlistPreview, removedIds: string[] = []) {
  await getCurrentUserId();
  await saveWishlistPositions(withRemovedUpdates(preview, removedIds));
}

export async function moveMediaToWishlist(collection: MediaItem[], item: MediaItem, position: number, removedIds: string[] = []) {
  const filteredCollection = removedIds.length
    ? collection.filter((entry) => entry.id === item.id || !removedIds.includes(entry.id))
    : collection;
  const preview = buildWishlistPreview(filteredCollection, item, position);

  await saveWishlistPreview(preview, removedIds);

  return preview;
}

export async function removeMediaFromWishlist(collection: MediaItem[], item: MediaItem) {
  await getCurrentUserId();
  await saveWishlistPositions(getRemovalUpdates(collection.filter((wishlistItem) => wishlistItem.type === item.type), item));
}
