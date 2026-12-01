import { z } from "zod";

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((value) => value.replace(/^@/, "").toLowerCase())
    .pipe(z.string().regex(/^[a-z0-9_.]{3,20}$/, "Use de 3 a 20 caracteres: letras minúsculas, números, ponto ou _.")),
  displayName: z.string().trim().max(50, "Use no máximo 50 caracteres."),
  bio: z.string().trim().max(160, "Use no máximo 160 caracteres."),
  isPublic: z.boolean(),
});

export type UpdateProfileInput = z.input<typeof updateProfileSchema>;
export type UpdateProfileDTO = z.output<typeof updateProfileSchema>;
