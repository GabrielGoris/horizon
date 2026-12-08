import { z } from "zod";
import { t } from "../../../i18n/index.ts";

export const gameCompletionSchema = z.object({
  finishedAt: z.string().min(1, t("errors.completionDateRequired")),
  rating: z.string(),
  hoursPlayed: z.string().optional(),
  completionType: z.string().optional(),
});

export type GameCompletionDTO = z.infer<typeof gameCompletionSchema>;
