import { z } from "zod";
import { t } from "../../../i18n/index.ts";

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((value) => value.replace(/^@/, "").toLowerCase())
    .pipe(z.string().regex(/^[a-z0-9_.]{3,20}$/, t("errors.usernameFormat"))),
  displayName: z.string().trim().max(50, t("errors.max50")),
  bio: z.string().trim().max(160, t("errors.max160")),
  isPublic: z.boolean(),
});

export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
export type UpdateProfileDTO = z.output<typeof updateProfileSchema>;
