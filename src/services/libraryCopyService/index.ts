import type { CreateMediaDTO } from "../../schemas/media/dto/create-media.dto";
import type { MediaItem } from "../../types";
import { toMediaSnapshot } from "../../utils/mediaSnapshot";
import { createMedia, deleteMedia, findExistingMediaId } from "../mediaService";

function toQueueMedia(item: MediaItem): CreateMediaDTO {
  return { ...toMediaSnapshot(item), status: "queue", type: item.type };
}

export function findInMyLibrary(item: MediaItem) {
  return findExistingMediaId(toQueueMedia(item));
}

export async function addToMyQueue(item: MediaItem) {
  const created = await createMedia(toQueueMedia(item));

  if (!created) throw new Error("Não foi possível adicionar a obra à sua lista.");

  return created;
}

export function removeFromMyLibrary(item: MediaItem) {
  return deleteMedia(item);
}
