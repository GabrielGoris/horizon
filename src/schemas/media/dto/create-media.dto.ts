import { z } from "zod";
import { t } from "../../../i18n/index.ts";

export const createMediaSchema = z.object({
  title: z.string().min(1, t("errors.titleRequired")),
  creator: z.string().optional(),
  director: z.string().optional(),
  type: z.enum(["animes", "movies", "games", "books"] as const),
  media_format: z.enum(["movie", "series"] as const).optional(),
  book_format: z.enum(["book", "manga", "comic"] as const).or(z.literal("")).optional(),
  volume_number: z.string().regex(/^\d{0,4}$/, t("errors.onlyNumbers")).optional(),
  category: z.string().optional(),
  cover: z.string().url(t("errors.invalidUrl")).or(z.literal("")).optional(),
  backdrop: z.string().url(t("errors.invalidUrl")).or(z.literal("")).optional(),
  status: z.enum(["queue", "in_progress", "incomplete", "dropped", "complete", "want_to_buy", "unplanned"] as const),
  release_year: z.string().optional(),
  completed_year: z.string().optional(),
  watched_at: z.string().optional(),
  isbn: z.string().optional(),
  page_count: z.string().optional(),
  runtime_minutes: z.string().optional(),
  season_count: z.string().optional(),
  episode_count: z.string().optional(),
  campaign_hours: z.string().optional(),
  hours_played: z.string().optional(),
  rating: z.string().optional(),
  meta: z.string().optional(),
  description: z.string().optional(),
});

export type CreateMediaDTO = z.infer<typeof createMediaSchema>;
