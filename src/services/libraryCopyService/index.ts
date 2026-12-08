import type { CreateMediaDTO } from "../../schemas/media/dto/create-media.dto";
import type { MediaItem } from "../../types";
import { toMediaSnapshot } from "../../utils/mediaSnapshot";
import { createMedia, deleteMedia, findExistingMediaId } from "../mediaService";
import { t } from "../../i18n/index.ts";

function toQueueMedia(item: MediaItem): CreateMediaDTO {
  return { ...toMediaSnapshot(item), status: "queue", type: item.type };
}

export function findInMyLibrary(item: MediaItem) {
  return findExistingMediaId(toQueueMedia(item));
}

export async function addToMyQueue(item: MediaItem) {
  const created = await createMedia(toQueueMedia(item));

  if (!created) throw new Error(t("errors.naoFoiPossivelAdicionarA"));

  return created;
}

export function removeFromMyLibrary(item: MediaItem) {
  return deleteMedia(item);
}
