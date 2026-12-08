import { z } from "zod";
import { t } from "../../../i18n/index.ts";

export const audiovisualCompletionSchema = z.object({
  watchedAt: z.string().min(1, t("errors.watchedDateRequired")),
  rating: z.string(),
});

export type AudiovisualCompletionDTO = z.infer<typeof audiovisualCompletionSchema>;
