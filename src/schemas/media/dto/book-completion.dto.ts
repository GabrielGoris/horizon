import { z } from "zod";
import { t } from "../../../i18n/index.ts";

export const bookCompletionSchema = z.object({
  finishedAt: z.string().min(1, t("errors.completionDateRequired")),
  rating: z.string(),
  pages: z.string().optional(),
});

export type BookCompletionDTO = z.infer<typeof bookCompletionSchema>;
